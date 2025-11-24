from app.models.user_model import UserModel
from app.models.department_member_model import DepartmentMemberModel
from app.models.task_model import TaskModel
from app.extensions import db
from datetime import datetime as dt
from app.services.temporary_task_service import TemporaryTaskService
from app.services.notification_service import NotificationService
from app.services.email_service import send_notification_emails
from app.utils.jwt_utils import create_approval_token, decode_approval_token
from flask import current_app
from app.services.push_service import PushService


class UserService:
    @staticmethod
    def get_all_users_for_management():
        """Get all users with role='user' as well as role='admin' for admin management"""
        from app.models.department_member_model import DepartmentMemberModel
        
        # Get all active users
        active_users = UserModel.get_all_users_with_flag_active()
        
        # Get all superadmin emails
        superadmins = DepartmentMemberModel.get_super_admins()
        superadmin_emails = {sa['email'] for sa in superadmins}
        
        # Filter out superadmins from the active users list
        filtered_users = [user for user in active_users if user['email'] not in superadmin_emails]
        
        return filtered_users

    @staticmethod
    def get_user_data(email):
        user = UserModel.get_user_by_email(email)
        if user:
            user.pop("_id", None)
        return user

    @staticmethod
    def update_user_flag(email, action, admin_email=None):
        """Update user flag (active/suspend/delete)"""
        if action not in ["active", "suspend", "delete"]:
            raise ValueError("Invalid action. Must be 'active', 'suspend', or 'delete'")

        if action == "delete":
            result = UserModel.delete_user(email)
            if result.deleted_count == 0:
                raise ValueError("User not found")
            return "User deleted successfully"
        else:
            result = UserModel.update_user_flag(email, action)
            if result.modified_count == 0:
                raise ValueError("User not found")
            
            # If activating a user and admin_email is provided, add user to admin's department
            if action == "active" and admin_email:
                from app.models.department_member_model import DepartmentMemberModel
                
                # Check if user already has department roles
                existing_roles = DepartmentMemberModel.get_user_roles(email)
                
                if not existing_roles:  # Only add if user has no existing roles
                    admin_roles = DepartmentMemberModel.get_user_roles(admin_email)
                    if admin_roles:
                        # Add user to admin's first department with "user" role
                        admin_department = admin_roles[0]['department_name']
                        DepartmentMemberModel.add_member(email, admin_department, "user")
            
            return f"User flag updated to {action}"

    @staticmethod
    def mark_user_unavailable(user_email, data):
        try:
            try:
                start_date = dt.strptime(data['start_date'], '%Y-%m-%d')
                end_date = dt.strptime(data['end_date'], '%Y-%m-%d')
                if start_date > end_date:
                    return {"success":False, "error": "Start date can not be after end date"}
                
                data["start_date"] = start_date
                data["end_date"] = end_date
                
            except ValueError:
                return {"success":False, "error": "Invalid date format. Please use YYYY-MM-DD"}
            assigned_to = data["assigned_to"]

            if assigned_to == 'let_admin_decide':
                unavailable_data = {
                    "user_email": user_email,
                    "start_date": data['start_date'],   # converted into datetime objects
                    "end_date": data['end_date'],
                    "reason": data['reason']
                }
                try:
                    UserModel.create_unavailable_users(unavailable_data)

                    user = UserModel.get_user_by_email(user_email)
                    user_departments = user.get("departments", [])
                    admin_emails = set()
                    
                    # Always include super admins
                    super_admins = DepartmentMemberModel.get_super_admins()
                    for admin in super_admins:
                        admin_emails.add(admin['email'])
                    
                    # Add department admins for user's departments
                    for department in user_departments:
                        admins = DepartmentMemberModel.get_admins_by_department(department)
                        for admin in admins:
                            admin_emails.add(admin['email'])
                    
                    admin_emails = list(admin_emails)

                    if admin_emails:
                        
                        notification_data = {
                            "notification_type": "unavailable",
                            "title": "Unavailability Request",
                            "message": f"{user_email} has requested to mark themselves as unavailable from {data['start_date']} to {data['end_date']}.",
                            "data": None
                        }
                        for admin_email in admin_emails:
                            PushService.send_push_notification(admin_email, notification_data)

                        # Send email notification to admin


                        admin_message = f"""Dear Admin,

    A new unavailability request has been submitted:

    User: {user_email}
    Period: {data['start_date']} to {data['end_date']}
    Reason: {data['reason']}

    Please review and assign tasks accordingly.
    """
                        send_notification_emails(admin_emails, admin_message)

                    
                    
                    return {"success": True, "message": "Request sent to admin for task assignment"}
                except Exception as e:
                    if "duplicate key error" in str(e).lower():
                        return {"success": False, "error": "You have already marked yourself as unavailable. Please wait for admin to process your request."}
                    raise e
            else:
                tasks = TaskModel.get_all_tasks_by_user(user_email)
                if not tasks:
                    return {"success": True, "message": "You don't have any tasks assigned for admin to decide"}
                
                for task in tasks:
                    assignment_data = {
                        "task_id": task["task_id"],
                        "assigned_to": assigned_to,
                        "assignment_start_date": data['start_date'],
                        "assignment_end_date": data['end_date'],
                        "reason": f"User unavailable: {data['reason']}"
                    }
                    result = TemporaryTaskService.assign_task_temporarily(
                        assigner_email=user_email,
                        assignment_data=assignment_data
                    )

                    if not result["success"]:
                        return {"success": False, "error": result["error"]}
                    
                return {
                    "success": True,
                    "message": f"{len(tasks)} Tasks assigned to the selected user temporarily"
                }
        except Exception as e:
            return {"success": False, "error": f" Failed to mark user unavailable  in UserService: {str(e)}"}



    @staticmethod
    def get_unavailable_users_requests():
        """Get all unavailable user requests with task counts"""
        try:
            unavailable_users = UserModel.get_all_unavailable_users()
            result = []
            
            for user in unavailable_users:
                try:
                    tasks = TaskModel.get_all_tasks_by_user(user["user_email"])
                    task_count = len(tasks) if tasks else 0
                    
                    user_data = {
                        **user,
                        "task_count": task_count
                    }
                except Exception as task_error:
                    # If there's an error getting tasks, setting count to 0 but including the user
                    user_data = {
                        **user,
                        "task_count": 0
                    }
                result.append(user_data)
            
            return {
                "success": True,
                "data": result
            }
        except Exception as e:
            return {
                "success": False,
                "error": f"Failed to get unavailable users: {str(e)}"
            }

    @staticmethod
    def decline_unavailable_user_request(user_email, admin_email):
        """Decline an unavailable user request and notify the user"""
        try:
            unavailable_user = UserModel.get_unavailable_user_by_email(user_email)
            if not unavailable_user:
                return {
                    "success": False,
                    "error": "Unavailable user request not found"
                }

            delete_result = UserModel.delete_unavailable_user(user_email)
            if delete_result.deleted_count == 0:
                return {
                    "success": False,
                    "error": "Failed to delete unavailable user request"
                }

            admin_user = UserModel.get_user_by_email(admin_email)
            admin_name = admin_user.get('name', admin_email) if admin_user else admin_email

            # Create notification for the user using unified approach
            NotificationService.send_notifications(
                user_emails=[user_email],
                notification_type="unavailable_request_declined",
                title="Unavailability Request Declined",
                message_template="Your request to mark yourself as unavailable has been declined by {admin_name} ({admin_email}).",
                data={
                    "start_date": unavailable_user.get("start_date").isoformat(),
                    "end_date": unavailable_user.get("end_date").isoformat(),
                    "reason": unavailable_user.get("reason"),
                    "declined_by": admin_email,
                    "declined_by_name": admin_name
                },
                message_params={
                    "admin_name": admin_name,
                    "admin_email": admin_email
                }
            )

            return {
                "success": True,
                "message": f"Unavailable user request for {user_email} has been declined and user has been notified"
            }

        except Exception as e:
            return {
                "success": False,
                "error": f"Error declining unavailable user request: {str(e)}"
            }

    @staticmethod
    def assign_tasks_for_unavailable_user(user_email, assigned_to, admin_email):
        """Assign all tasks from unavailable user to another user"""
        try:
            user_data = UserModel.get_unavailable_user_by_email(user_email)
            tasks = TaskModel.get_all_tasks_by_user(user_email)
            
            if not tasks:
                return {
                    "success": True,
                    "message": "No tasks found to assign"
                }

            assigned_tasks = []
            for task in tasks:
                assignment_data = {
                    "task_id": task["task_id"],
                    "assigned_to": assigned_to,
                    "assignment_start_date": user_data["start_date"],
                    "assignment_end_date": user_data["end_date"],
                    "reason": f"Admin assigned: {user_data['reason']}"
                }
                result = TemporaryTaskService.assign_task_temporarily(
                    assigner_email=admin_email,
                    assignment_data=assignment_data,
                    send_note=False  # Don't send individual emails
                )
                
                if not result["success"]:
                    return {
                        "success": False,
                        "error": result["error"]
                    }
                assigned_tasks.append(task)
    
            if assigned_tasks:
                admin_user = UserModel.get_user_by_email(admin_email)
                admin_name = admin_user.get('name', admin_email) if admin_user else admin_email

                NotificationService.notify_bulk_task_assignment(
                    assigned_tasks=assigned_tasks,
                    assigned_to=assigned_to,
                    assigned_by=admin_email,
                    assigned_by_name=admin_name,
                    reason=user_data['reason'],
                    date_range=f"{user_data['start_date']} to {user_data['end_date']}"
                )
            
            UserModel.delete_unavailable_user(user_email)
            return {
                "success": True,
                "message": f"{len(tasks)} tasks assigned successfully"
            }
        except Exception as e:
            return {
                "success": False,
                "error": f"Failed to assign tasks: {str(e)}"
            }
    

    @staticmethod
    def process_email_approval(token, action):
        try:
            payload = decode_approval_token(token)

            user_email = payload['user_email']
            
            user = UserModel.get_user_by_email(user_email)
            if not user:
                return {
                    "success": False,
                    "error": "User not found",
                    "status_code": 404
                }

            if action == 'approve':
                if user.get('flag') == 'active':
                    return {
                        "success": False,
                        "error": "User is already active",
                        "status_code": 400
                    }
                
                result = UserModel.update_user_flag(user_email, "active")
                if result.modified_count > 0:
                    # Get admin's department and add user to it with "user" role
                    admin_email = payload.get('admin_email')
                    if admin_email:
                        from app.models.department_member_model import DepartmentMemberModel
                        admin_roles = DepartmentMemberModel.get_user_roles(admin_email)
                        
                        if admin_roles:
                            # Add user to admin's first department with "user" role
                            admin_department = admin_roles[0]['department_name']
                            DepartmentMemberModel.add_member(user_email, admin_department, "user")
                    
                    UserService.send_welcome_email(user_email)
                    return {
                        "success": True,
                        "message": f"User {user_email} approved successfully",
                        "user_email": user_email,
                        "status_code": 200
                    }
                else:
                    return {
                        "success": False,
                        "error": "Failed to update user status",
                        "status_code": 500
                    }
            
            elif action == 'reject':
                result = UserModel.delete_user(user_email)
                if result.deleted_count > 0:
                    return {
                        "success": True,
                        "message": f"User {user_email} rejected and removed",
                        "user_email": user_email,
                        "status_code": 200
                    }
                else:
                    return {
                        "success": False,
                        "error": "Failed to delete user",
                        "status_code": 500
                    }
            
            else:
                return {
                    "success": False,
                    "error": "Invalid action",
                    "status_code": 400
                }

        except Exception as e:
            return {
                "success": False,
                "error": f"Error processing approval: {str(e)}",
                "status_code": 500
            }

    @staticmethod
    def send_welcome_email(user_email):
        try:
            user = UserModel.get_user_by_email(user_email)
            if not user:
                return
                
            frontend_url = current_app.config.get('FRONTEND_URL', '#')
            
            message = f"""Dear {user.get('name', 'User')},

    Welcome to the Task Management Portal!
    Your account has been approved and you can now access the Portal.
    Click here to login: {frontend_url}

    Best regards,
    Admin Team
    """
            
            send_notification_emails([user_email], message, subject="Account Approved - Welcome!")
            
        except Exception as e:
            current_app.logger.error(f"Failed to send welcome email to {user_email}: {str(e)}")

    @staticmethod
    def notify_admin_new_user(user_email, user_name):
        """Send email notification to admins about new user signup with approval buttons"""
        try:
            # This will fetch all users who are admin in at least one department
            admin_members = db.department_members.find({"role": "admin"}, {"_id": 0, "email": 1})
            admin_emails = list(set(member['email'] for member in admin_members))

            if not admin_emails:
                current_app.logger.warning("No admin users found to notify for new user approval.")
                return

            base_url = current_app.config.get('BACKEND_URL', '#')
            
            for admin_email in admin_emails:
                approve_token = create_approval_token(user_email, admin_email, 'approve')
                reject_token = create_approval_token(user_email, admin_email, 'reject')
                
                approve_url = f"{base_url}/admin/approve-user/{approve_token}"
                reject_url = f"{base_url}/admin/reject-user/{reject_token}"
                
                plain_message = f"""Dear Admin,
                A new user has signed up and requires approval:
                Name: {user_name}
                Email: {user_email}
                Status: Pending Approval
                To approve: {approve_url}
                To reject: {reject_url}
                Or login to the admin dashboard to take action manually.
                """
                
                html_message = f"""
                <html>
                <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                    <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
                        <h2 style="color: #2c3e50; text-align: center;">🔔 New User Signup</h2>
                        
                        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                            <h3 style="margin-top: 0; color: #495057;">User Details:</h3>
                            <p><strong>Name:</strong> {user_name}</p>
                            <p><strong>Email:</strong> {user_email}</p>
                            <p><strong>Status:</strong> <span style="color: #ffc107; font-weight: bold;">Pending Approval</span></p>
                        </div>
                        
                        <div style="text-align: center; margin: 30px 0;">
                            <h3 style="color: #495057;">Quick Actions:</h3>
                            <a href="{approve_url}" 
                            style="display: inline-block; background: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 0 10px; font-weight: bold;">
                                ✅ Approve User
                            </a>
                            <a href="{reject_url}" 
                            style="display: inline-block; background: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 0 10px; font-weight: bold;">
                                ❌ Reject User
                            </a>
                        </div>
                        
                        <div style="background: #e9ecef; padding: 15px; border-radius: 5px; margin-top: 20px;">
                            <p style="margin: 0; font-size: 14px; color: #6c757d;">
                                <strong>Note:</strong> These links will expire in 2 days. You can also manage users through the 
                                <a href="{current_app.config.get('FRONTEND_URL', '#')}" style="color: #007bff;">admin dashboard</a>.
                            </p>
                        </div>
                    </div>
                </body>
                </html>
                """
                
                send_notification_emails(
                    [admin_email], 
                    plain_message, 
                    subject="New User Signup - Approval Required",
                    html_message=html_message
                )
                
        except Exception as e:
            current_app.logger.error(f"Failed to send admin notification for new user {user_email}: {str(e)}")
