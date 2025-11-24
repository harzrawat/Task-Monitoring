from flask import request, jsonify
from app.services.user_service import UserService
from app.models.department_member_model import DepartmentMemberModel
from app.utils.auth_decorators import auth_required


class UserController:
    @staticmethod
    @auth_required
    def mark_unavailable(payload):
        try:
            data = request.json
            user_email = payload['user']['email']
            
            result = UserService.mark_user_unavailable(user_email, data)
            
            if result["success"]:
                return jsonify({
                    "success": True,
                    "message": result["message"]
                }), 200
            else:
                return jsonify({
                    "success": False,
                    "error": result["error"]
                }), 400
                
        except Exception as e:
            return jsonify({
                "success": False,
                "error": f"Error marking user unavailable: {str(e)}"
            }), 500

    @staticmethod
    @auth_required
    def get_user_data(payload):
        """Get user profile data from the database."""
        try:
            user_email = payload['user']['email']
            user_data = UserService.get_user_data(user_email)
            
            if user_data:
                department_roles = DepartmentMemberModel.get_user_roles(user_email)
                
                # Check if user is superadmin
                is_superadmin = DepartmentMemberModel.is_superadmin(user_email)
                
                if is_superadmin:
                    # For superadmins, create department roles for all departments
                    all_departments = DepartmentMemberModel.get_all_departments()
                    
                    # If no departments exist, provide default departments for superadmin
                    if not all_departments:
                        all_departments = [
                            "Trading", 
                            "Operations", 
                            "IT", 
                            "Finance", 
                            "HR", 
                            "Risk Management",
                            "Compliance"
                        ]
                    
                    department_roles = [
                        {"department_name": dept, "role": "superadmin", "_id": "superadmin_global"}
                        for dept in all_departments
                    ]
                    # Add the global superadmin record
                    department_roles.append({"department_name": None, "role": "superadmin", "_id": "superadmin_global"})
                else:
                    # Convert ObjectId to string for JSON serialization for regular users
                    for role in department_roles:
                        role['_id'] = str(role['_id'])
                
                user_data['department_roles'] = department_roles
                user_data['is_superadmin'] = is_superadmin
                return jsonify(user_data), 200
            else:
                return jsonify({"success": False, "error": "User not found"}), 404
        
        except Exception as e:
            return jsonify({
                "success": False,
                "error": f"Error fetching user data: {str(e)}"
            }), 500
