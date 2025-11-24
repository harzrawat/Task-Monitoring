from app.models.user_model import UserModel
from app.models.department_member_model import DepartmentMemberModel
from app.services.notification_service import NotificationService
from app.services.push_service import PushService
from datetime import datetime, timezone

class DepartmentService:
    
    @staticmethod
    def get_all_superadmins():
        """Get all unique superadmin email addresses"""
        try:
            from app.extensions import db
            # Superadmins are stored with department_name: null
            superadmins = list(db.department_members.find(
                {"role": "superadmin", "department_name": None},
                {"email": 1, "_id": 0}
            ))
            return [sa["email"] for sa in superadmins]
        except Exception as e:
            print(f"Error getting superadmins: {str(e)}")
            return []
    
    @staticmethod
    def create_department_and_add_members(admin_email, department_name, user_emails):
        """
        Creates a new department and adds a list of users.
        Only superadmins can perform this action.
        """
        try:
            # For this action, only a superadmin can perform it.
            if not DepartmentMemberModel.is_superadmin(admin_email):
                 return {
                    "success": False,
                    "error": "Only superadmins can create new departments and assign users."
                }

            # Check if department already exists (case-insensitive)
            all_departments = DepartmentMemberModel.get_all_departments()
            department_exists = any(
                existing_dept.lower() == department_name.lower() 
                for existing_dept in all_departments
            )
            if department_exists:
                return {
                    "success": False,
                    "error": f"Department '{department_name}' already exists (case-insensitive check). Please use a different name."
                }

            # Add the selected users to the department
            added_users = []
            skipped_users = []
            for user_email in user_emails:
                user = UserModel.get_user_by_email(user_email)
                if not user:
                    skipped_users.append({"email": user_email, "reason": "User not found"})
                    continue
                
                if DepartmentMemberModel.get_member(user_email, department_name):
                    skipped_users.append({"email": user_email, "reason": "User already in department"})
                    continue

                DepartmentMemberModel.add_member(user_email, department_name, "user")
                added_users.append(user_email)

            return {
                "success": True,
                "message": f"Successfully created/updated department '{department_name}'.",
                "details": {
                    "added_users": added_users,
                    "skipped_users": skipped_users
                }
            }
        except Exception as e:
            return {
                "success": False,
                "error": f"An error occurred: {str(e)}"
            }
    @staticmethod
    def remove_user_from_department_with_validation(admin_email, user_email, department):
        """Admin removes a user from a department with validation"""
        try:
            # Validate admin permissions for this department
            member = DepartmentMemberModel.get_member(admin_email, department)
            if not member or member.get('role') != 'admin':
                # Check if user is superadmin (they have global access)
                if not DepartmentMemberModel.is_superadmin(admin_email):
                    return {
                        "success": False,
                        "error": "Admin access required for this department"
                    }
            
            # Call the main method
            return DepartmentService.remove_user_from_department(admin_email, user_email, department)
            
        except Exception as e:
            return {
                "success": False,
                "error": f"Error removing user from department: {str(e)}"
            }

    @staticmethod
    def remove_user_from_department(admin_email, user_email, department):
        """Admin removes a user from a department"""
        try:
            admin_user = UserModel.get_user_by_email(admin_email)
            
            # Check if user is a global superadmin
            if not DepartmentMemberModel.is_superadmin(admin_email):
                # If not superadmin, check if they're admin of this specific department
                member_info = DepartmentMemberModel.get_member(admin_email, department)
                if not member_info or member_info.get('role') != 'admin':
                    return {
                        "success": False,
                        "error": "Only admins or superadmins of this department can remove users."
                    }

            user = UserModel.get_user_by_email(user_email)
            if not user:
                return {"success": False, "error": "User not found"}

            if not DepartmentMemberModel.get_member(user_email, department):
                return {"success": False, "error": "User is not in this department"}

            result = DepartmentMemberModel.remove_member(user_email, department)

            if result.deleted_count > 0:
                admin_name = admin_user.get('name', admin_email) if admin_user else admin_email
                notification_data = {
                    "notification_type": "department_removed",
                    "title": "Removed from Department",
                    "message": f"You have been removed from the '{department}' department by {admin_name}.",
                    "data": {
                        "admin_email": admin_email,
                        "admin_name": admin_name,
                        "department": department
                    }
                }
                
                PushService.send_push_notification(user_email, notification_data)
                
                return {
                    "success": True,
                    "message": f"User {user_email} removed from '{department}' department"
                }
            else:
                return {
                    "success": False,
                    "error": "Failed to remove user from department"
                }
                
        except Exception as e:
            return {
                "success": False,
                "error": f"Error removing user from department: {str(e)}"
            }
    
    @staticmethod
    def get_users_by_department(department):
        """Get all users in a specific department with their roles."""
        try:
            members = DepartmentMemberModel.get_department_members(department)
            users_with_roles = []
            for member in members:
                user_details = UserModel.get_user_by_email(member['email'])
                if user_details and user_details.get('flag') == 'active':
                    users_with_roles.append({
                        "email": user_details['email'],
                        "name": user_details['name'],
                        "role": member['role']
                    })
            return {
                "success": True,
                "data": users_with_roles
            }
        except Exception as e:
            return {
                "success": False,
                "error": f"Error fetching users by department: {str(e)}"
            }
