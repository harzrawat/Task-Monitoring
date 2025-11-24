from functools import wraps
from flask import request, jsonify
from app.services.auth_service import AuthService
from app.models.department_member_model import DepartmentMemberModel

def auth_required(f):
    """Basic authentication decorator - requires valid token and active user"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        payload, auth_error = AuthService.authenticate_request(request)
        if auth_error:
            return jsonify({"error": auth_error["error"]}), auth_error["status"]
        
        # Check if user is active
        active_error = AuthService.require_active_user(payload)
        if active_error:
            return jsonify({"error": active_error["error"]}), active_error["status"]
        
        return f(payload, *args, **kwargs)
    return decorated_function


def admin_required(f):
    """Admin authentication decorator - requires valid token, active user, and admin or superadmin role"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        payload, auth_error = AuthService.authenticate_request(request)
        if auth_error:
            return jsonify({"error": auth_error["error"]}), auth_error["status"]

        # Check if user is active
        active_error = AuthService.require_active_user(payload)
        if active_error:
            return jsonify({"error": active_error["error"]}), active_error["status"]

        try:
            user_email = payload['user']['email']
        except KeyError:
            return jsonify({"error": "Invalid token payload"}), 401
            
        # Check if user is superadmin (superadmins have access to everything)
        if DepartmentMemberModel.is_superadmin(user_email):
            return f(payload, *args, **kwargs)
            
        # Check if user is admin in any department
        user_roles = DepartmentMemberModel.get_user_roles(user_email)
        is_admin = any(role.get('role') == 'admin' for role in user_roles)
        
        if not is_admin:
            return jsonify({"error": "Admin access required"}), 403

        return f(payload, *args, **kwargs)
    return decorated_function


def superadmin_required(f):
    """Superadmin authentication decorator - requires valid token, active user, and superadmin role"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        payload, auth_error = AuthService.authenticate_request(request)
        if auth_error:
            return jsonify({"error": auth_error["error"]}), auth_error["status"]

        # Check if user is active
        active_error = AuthService.require_active_user(payload)
        if active_error:
            return jsonify({"error": active_error["error"]}), active_error["status"]

        try:
            user_email = payload['user']['email']
        except KeyError:
            return jsonify({"error": "Invalid token payload"}), 401
            
        # Check if user is superadmin (stored with department_name: null)
        if not DepartmentMemberModel.is_superadmin(user_email):
            return jsonify({"error": "Superadmin access required"}), 403

        return f(payload, *args, **kwargs)
    return decorated_function

def require_department_assignment(f):
    """Decorator to check if user has department roles assigned"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        payload, auth_error = AuthService.authenticate_request(request)
        if auth_error:
            return jsonify({"error": auth_error["error"]}), auth_error["status"]

        # Check if user is active
        active_error = AuthService.require_active_user(payload)
        if active_error:
            return jsonify({"error": active_error["error"]}), active_error["status"]

        try:
            user_email = payload['user']['email']
        except KeyError:
            return jsonify({"error": "Invalid token payload"}), 401
            
        # Check if user has any department roles assigned
        department_roles = DepartmentMemberModel.get_user_roles(user_email)
        if not department_roles:
            return jsonify({"error": "No department assigned. Please contact an administrator."}), 403

        return f(payload, *args, **kwargs)
    return decorated_function
