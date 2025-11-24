from flask import request, jsonify, redirect, session, current_app, url_for
from flask_dance.contrib.google import google
from app.services.auth_service import AuthService
from app.utils.google_auth import get_google_user
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class AuthController:
    @staticmethod
    def auth_callback():
        frontend_url = current_app.config.get('FRONTEND_URL')

        if not frontend_url:
            return jsonify({"error": "Server configuration error"}), 500

        if not google.authorized:
            return redirect(f"{frontend_url}?error=auth_failed")

        print("getting google user info...")
        user_info = get_google_user()

        print("processing google auth callback to check in department_members collection for any role assigned...")
        result = AuthService.process_google_auth_callback(user_info)

        print(result)

        if result and "error" in result:
            if result["error"] == "no_department_assigned":
                redirect_url = f"{frontend_url}?error=no_department_assigned"
            else:
                redirect_url = f"{frontend_url}?error={result['error']}"
            return redirect(redirect_url)
        elif result and "status" in result:
            redirect_url = f"{frontend_url}?status={result['status']}"
            return redirect(redirect_url)
        elif result and result.get("success"):
            redirect_url = f"{frontend_url}?token={result['token']}"
            return redirect(redirect_url)
        else:
            redirect_url = f"{frontend_url}?error=unknown_error"
            return redirect(redirect_url)

    @staticmethod
    def google_login():

        if not google.authorized:
            return redirect(url_for("google.login"))

        user_info = get_google_user()

        result = AuthService.process_google_login(user_info)

        if result and "error" in result:
            return jsonify({"msg": result["error"]}), result.get("status_code", 400)
        elif result and "message" in result:
            return jsonify({"msg": result["message"]}), result.get("status_code", 202)
        elif result and result.get("success"):
            return jsonify({
                "token": result["token"],
                "role": result["role"]
            }), result.get("status_code", 200)
        else:
            return jsonify({"msg": "Unknown error occurred"}), 500

    @staticmethod
    def logout():
        try:
            if google.authorized:
                try:
                    google.get("/oauth2/v1/revoke")
                except Exception as e:
                    logger.warning(f"Failed to revoke Google token: {e}")

            session.clear()

            result = AuthService.logout_user()
            return jsonify({"msg": result["message"]}), 200
        except Exception as e:
            return jsonify({"msg": f"Logout failed: {str(e)}"}), 500

    @staticmethod
    def verify_token():
        auth_header = request.headers.get('Authorization')

        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({"valid": False, "msg": "No token provided"}), 401

        token = auth_header.split(' ')[1]

        payload = AuthService.verify_token(token)

        if payload:
            return jsonify({"valid": True, "user": payload["user"]}), 200
        else:
            return jsonify({"valid": False, "msg": "Invalid or expired token"}), 401

    @staticmethod
    def get_user_profile():
        """Get user profile from JWT token"""
        payload, auth_error = AuthService.authenticate_request(request)

        if auth_error:
            return jsonify({"msg": auth_error["error"]}), auth_error["status"]

        if payload and "user" in payload:
            user_data = payload["user"]
            user_email = user_data["email"]
            
            # Fetch complete department roles for the user
            from app.models.department_member_model import DepartmentMemberModel
            department_roles = DepartmentMemberModel.get_user_roles(user_email)
            
            # Check if user is superadmin
            is_superadmin = DepartmentMemberModel.is_superadmin(user_email)
            
            if is_superadmin:
                # For superadmins, create department roles for all departments
                all_departments = DepartmentMemberModel.get_all_departments()
                
                # If no departments exist, provide default departments for superadmin
                if not all_departments:
                    all_departments = [
                        "no department"
                    ]
                
                department_roles = [
                    {"department_name": dept, "role": "superadmin"}
                    for dept in all_departments
                ]
                # Add the global superadmin record
                department_roles.append({"department_name": None, "role": "superadmin"})
            
            # Add department_roles and is_superadmin to the response
            response_data = {
                **user_data,
                "department_roles": department_roles or [],
                "is_superadmin": is_superadmin
            }
            
            return jsonify(response_data)
        else:
            return jsonify({"msg": "Invalid user data"}), 500
