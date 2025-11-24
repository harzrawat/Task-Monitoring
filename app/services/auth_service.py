import os
from flask import current_app
from app.models.user_model import UserModel
from app.models.department_member_model import DepartmentMemberModel
from app.utils.jwt_utils import create_token, decode_token
from app.utils.google_auth import get_google_user
from app.services.user_service import UserService

class AuthService:
    @staticmethod
    def get_highest_priority_role(roles):
        """
        Get the highest priority role from a list of user roles.
        Priority order: superadmin > admin > user
        """
        if not roles:
            return None, None
            
        # Define role priority (higher number = higher priority)
        role_priority = {
            'superadmin': 3,
            'admin': 2,
            'user': 1
        }
        
        # Sort roles by priority (highest first)
        sorted_roles = sorted(roles, key=lambda x: role_priority.get(x.get('role', ''), 0), reverse=True)
        
        # Return the highest priority role
        highest_role = sorted_roles[0]
        return highest_role.get('role'), highest_role.get('department_name')

    @staticmethod
    def authenticate_request(request_obj):
        """Extracting and validate JWT token from request"""
        auth_header = request_obj.headers.get('Authorization')

        if not auth_header or not auth_header.startswith('Bearer '):
            return None, {"error": "Authorization header missing", "status": 401}

        token = auth_header.split(' ')[1]

        payload = decode_token(token)

        if not payload:
            return None, {"error": "Invalid token", "status": 401}

        return payload, None

    @staticmethod
    def require_admin(payload):
        if not payload or payload["user"]["role"] != "admin":
            return {"error": "Admin access required", "status": 403}
        return None

    @staticmethod
    def require_active_user(payload):
        if not payload:
            return {"error": "Invalid token", "status": 401}

        user = UserModel.get_user_by_email(payload["user"]["email"])
        if not user or user.get("flag") != "active":
            return {"error": "Your account has been suspended", "status": 403}
        return None
    
    @staticmethod
    def validate_domain(email):
        approved_domain = os.getenv("APPROVED_DOMAIN")

        is_valid = email.endswith(approved_domain)

        return is_valid

    @staticmethod
    def process_google_auth_callback(user_info):
        if not user_info:
            return {"error": "user_info_failed"}

        email = user_info["email"]
        name = user_info["name"]

        if not AuthService.validate_domain(email):
            return {"error": "domain_not_allowed"}

        existing_user = UserModel.get_user_by_email(email)

        if existing_user:
            user_flag = existing_user.get("flag")

            if user_flag == "active":
                all_member_info = DepartmentMemberModel.get_user_roles(email)
                
                # Check if user has any department roles assigned
                if not all_member_info:
                    return {"error": "no_department_assigned"}
                
                role = None
                department = None
                user_departments = []

                if all_member_info:
                    # Use highest priority role instead of first role
                    role, department = AuthService.get_highest_priority_role(all_member_info)
                    user_departments = [member.get('department_name') for member in all_member_info]

                # Only allow login if user has department roles
                token = create_token({
                    "name": existing_user["name"],
                    "email": email,
                    "role": role,
                    "department": department,
                    "flag": existing_user["flag"],
                    "departments": user_departments
                })
                return {
                    "success": True,
                    "token": token,
                    "role": role,
                    "department_roles": all_member_info
                }
            elif user_flag == "pending":
                return {"status": "pending_approval"}
            elif user_flag == "suspend":
                return {"error": "account_suspended"}
        else:
            UserModel.create_user(email, name, flag="pending")
            UserService.notify_admin_new_user(email, name)
            return {"status": "pending_approval"}

    @staticmethod
    def process_google_login(user_info):
        if not user_info:
            return {"error": "Failed to fetch user info", "status_code": 400}

        email = user_info["email"]
        name = user_info["name"]
        print("---------------------------------------------------")
        print(f"processing google login of: {email}")

        if not AuthService.validate_domain(email):
            return {
                "error": f"Email must be from {os.getenv('APPROVED_DOMAIN')} domain",
                "status_code": 403
            }

        existing_user = UserModel.get_user_by_email(email)
        print(bool(existing_user))

        if existing_user:
            user_flag = existing_user.get("flag")
            if user_flag == "active":
                all_member_info = DepartmentMemberModel.get_user_roles(email)
                
                for member in all_member_info:
                    print(member)
                
                # Check if user has any department roles assigned
                if not all_member_info:
                    return {
                        "error": "Your account is active but you have not been assigned to any department. Please contact an administrator.",
                        "status_code": 403
                    }
                
                role = None
                department = None
                user_departments = []

                if all_member_info:
                    # Use highest priority role instead of first role
                    role, department = AuthService.get_highest_priority_role(all_member_info)
                    user_departments = [member.get('department_name') for member in all_member_info]

                # Only allow login if user has department roles
                token = create_token({
                    "name": existing_user["name"],
                    "email": email,
                    "role": role,
                    "department": department,
                    "flag": existing_user["flag"],
                    "departments": user_departments
                })
                return {
                    "success": True,
                    "token": token,
                    "role": role,
                    "department_roles": all_member_info,
                    "status_code": 200
                }
            elif user_flag == "pending":
                return {
                    "message": "Your account is pending admin approval.",
                    "status_code": 202
                }
            else:
                return {
                    "error": "Your account has been suspended.",
                    "status_code": 403
                }
        else:
            UserModel.create_user(email, name, flag="pending")
            UserService.notify_admin_new_user(email, name)
            return {
                "message": "Signup request submitted. Awaiting admin approval.",
                "status_code": 202
            }

    @staticmethod
    def verify_token(token):
        """Verify JWT token and return payload"""
        result = decode_token(token)

        return result

    @staticmethod
    def logout_user():
        return {"message": "Logged out successfully"}
