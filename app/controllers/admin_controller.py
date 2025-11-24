from flask import request, jsonify, current_app
from app.services.user_service import UserService
from app.services.task_service import TaskService
from app.services.temporary_task_service import TemporaryTaskService
from app.utils.auth_decorators import admin_required, auth_required

class AdminController:

    @staticmethod
    @admin_required
    def get_all_users(payload):
        try:
            users = UserService.get_all_users_for_management()
            return jsonify(users), 200
        except Exception as e:
            return jsonify({"msg": f"Error fetching users: {str(e)}"}), 500

    @staticmethod
    @admin_required
    def update_user_flag(payload):
        """Update user flag: (active/suspend/delete)"""
        data = request.json
        if not data or "email" not in data or "action" not in data:
            return jsonify({"msg": "email and action are required"}), 400

        try:
            admin_email = payload["user"]["email"]
            message = UserService.update_user_flag(data["email"], data["action"], admin_email)
            return jsonify({"message": message}), 200
        except ValueError as e:
            return jsonify({"msg": str(e)}), 400
        except Exception as e:
            return jsonify({"msg": f"Error updating user: {str(e)}"}), 500

    @staticmethod
    @admin_required
    def get_scheduled_tasks(payload):
        """Get all scheduled (non-active) tasks"""
        try:
            department = request.args.get('department')
            tasks = TaskService.get_scheduled_tasks(department=department)
            return jsonify(tasks), 200
        except Exception as e:
            return jsonify({"success": False, "error": str(e)}), 500

    @staticmethod
    @admin_required
    def get_unavailable_users(payload):
        """Get all unavailable user requests"""
        try:
            result = UserService.get_unavailable_users_requests()
            if result["success"]:
                return jsonify(result["data"]), 200
            else:
                return jsonify({"msg": result["error"]}), 500
        except Exception as e:
            return jsonify({"msg": f"Error fetching unavailable users: {str(e)}"}), 500

    @staticmethod
    @admin_required
    def decline_unavailable_user_request(payload):
        """Decline an unavailable user request"""
        try:
            data = request.json
            user_email = data.get('user_email')

            if not user_email:
                return jsonify({"success": False, "error": "User email is required"}), 400

            result = UserService.decline_unavailable_user_request(
                user_email,
                admin_email=payload["user"]["email"]
            )
            if result["success"]:
                return jsonify(result), 200
            else:
                return jsonify({"success": False, "error": result["error"]}), 400
        except Exception as e:
            return jsonify({"success": False, "error": f"Error declining request: {str(e)}"}), 500

    @staticmethod
    @admin_required
    def assign_tasks_for_unavailable_user(payload):
        """Assign tasks for unavailable user to another user"""
        data = request.json
        if not data or "user_email" not in data or "assigned_to" not in data:
            return jsonify({"msg": "user_email and assigned_to are required"}), 400

        try:
            result = UserService.assign_tasks_for_unavailable_user(
                data["user_email"],
                data["assigned_to"],
                admin_email=payload["user"]["email"]
            )
            if result["success"]:
                return jsonify({"message": result["message"]}), 200
            else:
                return jsonify({"msg": result["error"]}), 400
        except Exception as e:
            return jsonify({"msg": f"Error assigning tasks: {str(e)}"}), 500


    @staticmethod
    # @admin_required
    def approve_user_via_email(token):
        """Handle user approval via email link """
        try:
            result = UserService.process_email_approval(token, 'approve')
            
            if result["success"]:
                return f"""
                <html><body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
                    <h2 style="color: #28a745;"> User Approved Successfully!</h2>
                    <p><strong>{result['user_email']}</strong> has been approved and activated.</p>
                    <p>The user has been notified via email and can now access the system.</p>
                    <p style="margin-top: 30px;">
                        <a href="{current_app.config.get('FRONTEND_URL', '#')}" 
                        style="background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
                            Go to Dashboard
                        </a>
                    </p>
                </body></html>
                """, result["status_code"]
            else:
                error_messages = {
                    400: " Invalid or Expired Link",
                    403: " Unauthorized", 
                    404: " User Not Found",
                    500: " Server Error"
                }
                return f"""
                <html><body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
                    <h2 style="color: #dc3545;">{error_messages.get(result['status_code'], ' Error')}</h2>
                    <p>{result['error']}</p>
                    {('<p>Please use the admin dashboard to approve users manually.</p>' if result['status_code'] == 400 else '')}
                </body></html>
                """, result["status_code"]

        except Exception as e:
            return f"""
            <html><body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
                <h2 style="color: #dc3545;"> Unexpected Error</h2>
                <p>An unexpected error occurred: {str(e)}</p>
            </body></html>
            """, 500

    @staticmethod
    # @admin_required
    def reject_user_via_email(token):
        """Handle user rejection via email link - Controller only handles auth and response"""
        try:
            result = UserService.process_email_approval(token, 'reject')
            
            if result["success"]:
                return f"""
                <html><body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
                    <h2 style="color: #dc3545;"> User Rejected</h2>
                    <p><strong>{result['user_email']}</strong> has been rejected and removed from the system.</p>
                    <p>The user will need to sign up again if they wish to request access.</p>
                    <p style="margin-top: 30px;">
                        <a href="{current_app.config.get('FRONTEND_URL', '#')}" 
                        style="background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
                            Go to Dashboard
                        </a>
                    </p>
                </body></html>
                """, result["status_code"]
            else:
                error_messages = {
                    400: " Invalid or Expired Link",
                    403: " Unauthorized",
                    404: " User Not Found", 
                    500: " Server Error"
                }
                return f"""
                <html><body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
                    <h2 style="color: #dc3545;">{error_messages.get(result['status_code'], '❌ Error')}</h2>
                    <p>{result['error']}</p>
                </body></html>
                """, result["status_code"]

        except Exception as e:
            return f"""
            <html><body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
                <h2 style="color: #dc3545;"> Unexpected Error</h2>
                <p>An unexpected error occurred: {str(e)}</p>
            </body></html>
            """, 500

    @staticmethod
    @admin_required
    def update_user_department_role(payload):
        """Update user's role in the admin's current department (admin-level access)"""
        try:
            from app.models.department_member_model import DepartmentMemberModel
            from app.models.user_model import UserModel
            from app.extensions import db
            
            data = request.json
            if not data or "user_email" not in data or "department" not in data or "new_role" not in data:
                return jsonify({"msg": "user_email, department, and new_role are required"}), 400

            user_email = data["user_email"]
            department = data["department"]
            new_role = data["new_role"]
            admin_email = payload["user"]["email"]
            
            # Validate role (admins can only assign user/admin roles, not superadmin)
            if new_role not in ["user", "admin", "none"]:
                return jsonify({"msg": "Invalid role. Admins can only assign 'user', 'admin', or 'none' roles"}), 400
            
            # Check if admin has permission for this department
            admin_roles = DepartmentMemberModel.get_user_roles(admin_email)
            admin_departments = []
            is_superadmin = DepartmentMemberModel.is_superadmin(admin_email)
            
            if is_superadmin:
                # Superadmins have access to all departments
                pass
            else:
                # Regular admins can only manage users in their own departments
                admin_departments = [role['department_name'] for role in admin_roles if role.get('role') == 'admin']
                if department not in admin_departments:
                    return jsonify({"msg": f"You don't have admin access to department '{department}'"}), 403
            
            # Check if target user exists and is active
            user = UserModel.get_user_by_email(user_email)
            if not user:
                return jsonify({"msg": "User not found"}), 404
            
            if user.get('flag') != 'active':
                return jsonify({"msg": "User is not active"}), 400
            
            # Prevent admins from modifying superadmin accounts
            if DepartmentMemberModel.is_superadmin(user_email):
                return jsonify({"msg": "Cannot modify superadmin accounts"}), 403
            
            # Handle role change
            if new_role == "none":
                # Remove user from department
                result = db.department_members.delete_one(
                    {"email": user_email, "department_name": department}
                )
                if result.deleted_count > 0:
                    return jsonify({"message": f"User {user_email} removed from {department}"}), 200
                else:
                    return jsonify({"msg": "User not found in this department"}), 404
            else:
                # Check if user is already in the department
                existing_member = DepartmentMemberModel.get_member(user_email, department)
                
                if existing_member:
                    # Update existing role
                    result = db.department_members.update_one(
                        {"email": user_email, "department_name": department},
                        {"$set": {"role": new_role}}
                    )
                    if result.modified_count > 0:
                        return jsonify({"message": f"User {user_email} role updated to {new_role} in {department}"}), 200
                    else:
                        return jsonify({"msg": "Failed to update user role"}), 500
                else:
                    # Add user to department with new role
                    DepartmentMemberModel.add_member(user_email, department, new_role)
                    return jsonify({"message": f"User {user_email} added as {new_role} to {department}"}), 200
                
        except Exception as e:
            return jsonify({"msg": f"Error updating user role: {str(e)}"}), 500
