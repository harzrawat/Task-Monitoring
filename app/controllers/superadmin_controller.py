from flask import request, jsonify
from app.services.user_service import UserService
from app.services.department_service import DepartmentService
from app.models.department_member_model import DepartmentMemberModel
from app.models.user_model import UserModel
from app.utils.auth_decorators import superadmin_required
from app.extensions import db

class SuperAdminController:

    
    @staticmethod
    @superadmin_required
    def assign_department_admin(payload):
        """Assign admin role to a user in a specific department"""
        try:
            data = request.json
            if not data or "user_email" not in data or "department" not in data:
                return jsonify({"msg": "user_email and department are required"}), 400

            user_email = data["user_email"]
            department = data["department"]
            
            # Check if user exists and is active
            user = UserModel.get_user_by_email(user_email)
            if not user:
                return jsonify({"msg": "User not found"}), 404
            
            if user.get('flag') != 'active':
                return jsonify({"msg": "User is not active"}), 400
            
            # Check if user is already in the department
            existing_member = DepartmentMemberModel.get_member(user_email, department)
            
            if existing_member:
                if existing_member.get('role') == 'admin':
                    return jsonify({"msg": "User is already an admin in this department"}), 400
                elif existing_member.get('role') == 'superadmin':
                    return jsonify({"msg": "User is already a superadmin in this department"}), 400
                else:
                    # Update user role from 'user' to 'admin'
                    result = db.department_members.update_one(
                        {"email": user_email, "department_name": department},
                        {"$set": {"role": "admin"}}
                    )
                    if result.modified_count > 0:
                        return jsonify({"message": f"User {user_email} promoted to admin in {department}"}), 200
                    else:
                        return jsonify({"msg": "Failed to update user role"}), 500
            else:
                # Add user as admin to the department
                DepartmentMemberModel.add_member(user_email, department, "admin")
                return jsonify({"message": f"User {user_email} added as admin to {department}"}), 200
                
        except Exception as e:
            return jsonify({"msg": f"Error assigning admin role: {str(e)}"}), 500

    @staticmethod
    @superadmin_required
    def remove_department_admin(payload):
        """Remove admin role from a user in a specific department (demote to user)"""
        try:
            data = request.json
            if not data or "user_email" not in data or "department" not in data:
                return jsonify({"msg": "user_email and department are required"}), 400

            user_email = data["user_email"]
            department = data["department"]
            
            # Check if user is in the department
            existing_member = DepartmentMemberModel.get_member(user_email, department)
            
            if not existing_member:
                return jsonify({"msg": "User is not in this department"}), 404
            
            if existing_member.get('role') != 'admin':
                return jsonify({"msg": "User is not an admin in this department"}), 400
            
            # Demote admin to user
            result = db.department_members.update_one(
                {"email": user_email, "department_name": department},
                {"$set": {"role": "user"}}
            )
            
            if result.modified_count > 0:
                return jsonify({"message": f"User {user_email} demoted from admin to user in {department}"}), 200
            else:
                return jsonify({"msg": "Failed to update user role"}), 500
                
        except Exception as e:
            return jsonify({"msg": f"Error removing admin role: {str(e)}"}), 500

    @staticmethod
    @superadmin_required
    def get_users_for_admin_assignment(payload):
        """Get all active users who can be assigned as admins"""
        try:
            department = request.args.get('department')
            if not department:
                return jsonify({"msg": "department parameter is required"}), 400
            
            # Get all active users
            active_users = list(db.users.find(
                {"flag": "active"}, 
                {"_id": 0, "email": 1, "name": 1}
            ))
            
            # Get current department members
            department_members = DepartmentMemberModel.get_department_members(department)
            department_emails = {member['email']: member['role'] for member in department_members}
            
            # Categorize users
            result = {
                "available_users": [],  # Users not in department
                "current_users": [],    # Users already in department (with roles)
                "current_admins": [],   # Current admins in department
                "superadmins": []       # Superadmins in department
            }
            
            for user in active_users:
                email = user['email']
                if email in department_emails:
                    role = department_emails[email]
                    user_with_role = {**user, "role": role}
                    
                    if role == 'admin':
                        result["current_admins"].append(user_with_role)
                    elif role == 'superadmin':
                        result["superadmins"].append(user_with_role)
                    else:  # role == 'user'
                        result["current_users"].append(user_with_role)
                else:
                    result["available_users"].append(user)
            
            return jsonify(result), 200
            
        except Exception as e:
            return jsonify({"msg": f"Error fetching users: {str(e)}"}), 500


    
    @staticmethod
    @superadmin_required
    def update_user_department_role(payload):
        """Update user's role in a specific department"""
        try:
            data = request.json
            if not data or "user_email" not in data or "department" not in data or "new_role" not in data:
                return jsonify({"msg": "user_email, department, and new_role are required"}), 400

            user_email = data["user_email"]
            department = data["department"]
            new_role = data["new_role"]
            
            # Validate role
            if new_role not in ["user", "admin", "superadmin", "none"]:
                return jsonify({"msg": "Invalid role. Must be 'user', 'admin', 'superadmin', or 'none'"}), 400
            
            # Check if user exists and is active
            user = UserModel.get_user_by_email(user_email)
            if not user:
                return jsonify({"msg": "User not found"}), 404
            
            if user.get('flag') != 'active':
                return jsonify({"msg": "User is not active"}), 400
            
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

    @staticmethod
    @superadmin_required
    def get_system_stats(payload):
        """Get system-wide statistics for superadmin dashboard"""
        try:
            # Get department count
            dept_count = len(db.department_members.distinct("department_name"))
            
            # Get user counts by role across all departments
            role_pipeline = [
                {"$group": {"_id": "$role", "count": {"$sum": 1}}},
                {"$sort": {"_id": 1}}
            ]
            role_stats = list(db.department_members.aggregate(role_pipeline))
            
            # Get total unique users in system
            total_users = len(db.department_members.distinct("email"))
            
            # Get user flag statistics
            flag_stats = list(db.users.aggregate([
                {"$group": {"_id": "$flag", "count": {"$sum": 1}}},
                {"$sort": {"_id": 1}}
            ]))
            
            # Get recent department activity (last 10 departments by creation)
            recent_departments = db.department_members.distinct("department_name")[-10:]
            
            stats = {
                "total_departments": dept_count,
                "total_users_in_departments": total_users,
                "role_distribution": {stat["_id"]: stat["count"] for stat in role_stats},
                "user_status_distribution": {stat["_id"]: stat["count"] for stat in flag_stats},
                "recent_departments": recent_departments
            }
            
            return jsonify(stats), 200
            
        except Exception as e:
            return jsonify({"msg": f"Error fetching system stats: {str(e)}"}), 500
