from flask import request, jsonify
from app.services.department_service import DepartmentService
from app.utils.auth_decorators import auth_required, admin_required, superadmin_required
from app.extensions import db
from app.models.department_member_model import DepartmentMemberModel


class DepartmentController:

    @staticmethod
    @admin_required
    def get_users_with_department_roles(payload):
        try:
            current_department = request.args.get('department')
            print(f"=== DEBUG: get_users_with_department_roles ===")
            print(f"Current department: {current_department}")
            print(f"Payload: {payload}")

            # 1. Get all superadmin emails
            superadmins = db.department_members.find(
                {"role": "superadmin", "department_name": None},
                {"_id": 0, "email": 1}
            )
            superadmin_emails = {sa["email"] for sa in superadmins}
            print(f"Superadmin emails found: {superadmin_emails}")
            print(f"Number of superadmins: {len(superadmin_emails)}")

            # 2. Get all users except superadmins
            all_users = list(db.users.find(
                {"email": {"$nin": list(superadmin_emails)}},
                {"_id": 0, "email": 1, "name": 1, "flag": 1}
            ))
            print(f"All users (excluding superadmins): {all_users}")
            print(f"Number of users (excluding superadmins): {len(all_users)}")

            # Check if there are any users at all in the database
            total_users = list(db.users.find({}, {"_id": 0, "email": 1, "name": 1, "flag": 1}))
            print(f"Total users in database: {total_users}")
            print(f"Total number of users in database: {len(total_users)}")

            # 3. Get current department memberships (only for this department)
            dept_roles = {}
            if current_department:
                memberships = db.department_members.find(
                    {"department_name": current_department},
                    {"_id": 0, "email": 1, "role": 1}
                )
                dept_roles = {m["email"]: m["role"] for m in memberships}
                print(f"Department roles for {current_department}: {dept_roles}")

            # 4. Merge: assign role or 'none'
            enhanced_users = [
                {**user, "current_department_role": dept_roles.get(user["email"], "none")}
                for user in all_users
            ]
            print(f"Enhanced users: {enhanced_users}")
            print(f"Number of enhanced users: {len(enhanced_users)}")
            print(f"=== END DEBUG ===")

            return jsonify(enhanced_users), 200

        except Exception as e:
            print(f"ERROR in get_users_with_department_roles: {str(e)}")
            return jsonify({"msg": f"Error fetching users with roles: {str(e)}"}), 500

    # def get_users_with_department_roles(payload):
    #     """Get all users with their roles across all departments for SuperAdmin"""
    #     try:
    #         current_department = request.args.get('department')
            
    #         # Get all users from users collection
    #         all_users = list(db.users.find(
    #             {},
    #             {"_id": 0, "email": 1, "name": 1, "flag": 1}
    #         ))
            
    #         # Get all department memberships
    #         department_memberships = list(db.department_members.find(
    #             {"role": {"$ne": "superadmin"}},
    #             {"_id": 0, "email": 1, "department_name": 1, "role": 1}
    #         ))

            
    #         # Create a mapping of user email to their department roles
    #         user_department_roles = {}
    #         for membership in department_memberships:
    #             email = membership['email']
    #             if email not in user_department_roles:
    #                 user_department_roles[email] = {}
    #             user_department_roles[email][membership['department_name']] = membership['role']
            
    #         # Enhance users with department role information
    #         enhanced_users = []
    #         for user in all_users:
    #             email = user['email']
    #             user_roles = user_department_roles.get(email, {})
                
    #             # Get role for current department
    #             current_dept_role = user_roles.get(current_department, 'none') if current_department else 'none'
                
    #             # Get all department roles for this user
    #             all_dept_roles = [
    #                 {"department": dept, "role": role} 
    #                 for dept, role in user_roles.items()
    #             ]
                
    #             enhanced_user = {
    #                 **user,
    #                 "current_department_role": current_dept_role,
    #                 "all_department_roles": all_dept_roles,
    #                 "departments": list(user_roles.keys())  # Keep for backward compatibility
    #             }
    #             enhanced_users.append(enhanced_user)
            
    #         return jsonify(enhanced_users), 200
            
    #     except Exception as e:
    #         return jsonify({"msg": f"Error fetching users with roles: {str(e)}"}), 500

    @staticmethod
    @superadmin_required
    def superadmin_get_all_departments(payload):
        """Get all departments with their admin and user counts"""
        try:
            # Get all departments (excluding null department_name for superadmins)
            pipeline = [
                {"$match": {"department_name": {"$ne": None}}},  # Exclude superadmin records
                {
                    "$group": {
                        "_id": "$department_name",
                        "admins": {
                            "$push": {
                                "$cond": [
                                    {"$eq": ["$role", "admin"]},
                                    {"email": "$email", "role": "$role"},
                                    "$$REMOVE"
                                ]
                            }
                        },
                        "users": {
                            "$push": {
                                "$cond": [
                                    {"$eq": ["$role", "user"]},
                                    {"email": "$email", "role": "$role"},
                                    "$$REMOVE"
                                ]
                            }
                        },
                        "total_members": {"$sum": 1}
                    }
                },
                {
                    "$project": {
                        "department_name": "$_id",
                        "admins": 1,
                        "users": 1,
                        "total_members": 1,
                        "admin_count": {"$size": "$admins"},
                        "user_count": {"$size": "$users"},
                        "_id": 0
                    }
                },
                {"$sort": {"department_name": 1}}
            ]
            
            departments = list(db.department_members.aggregate(pipeline))
            
            # Get all superadmins (they have access to all departments)
            superadmins = DepartmentService.get_all_superadmins()
            
            # Add superadmin info to each department
            for dept in departments:
                dept["superadmins"] = [{"email": email, "role": "superadmin"} for email in superadmins]
                dept["superadmin_count"] = len(superadmins)
            
            return jsonify({"departments": departments}), 200
            
        except Exception as e:
            return jsonify({"msg": f"Error fetching departments: {str(e)}"}), 500

    
    @staticmethod
    @admin_required
    def create_and_assign_department(payload):
        """Superadmin creates a department and assigns users to it"""
        try:
            data = request.get_json()
            if not data:
                return jsonify({"error": "No data provided"}), 400

            department_name = data.get("department_name")
            user_emails = data.get("user_emails")

            if not department_name or not isinstance(user_emails, list):
                return jsonify({"error": "department_name and a list of user_emails are required"}), 400

            admin_email = payload["user"]["email"]

            result = DepartmentService.create_department_and_add_members(
                admin_email, department_name, user_emails
            )

            if result.get("success"):
                return jsonify(result), 200
            else:
                return jsonify(result), 400

        except Exception as e:
            return jsonify({"error": f"Error creating department and assigning users: {str(e)}"}), 500
    
    @staticmethod
    @admin_required
    def remove_user_from_department(payload):
        try:
            data = request.get_json()
            if not data:
                return jsonify({"error": "No data provided"}), 400
            
            user_email = data.get("user_email")
            department = data.get("department")
            
            if not user_email or not department:
                return jsonify({"error": "user_email and department are required"}), 400
            
            admin_email = payload["user"]["email"]
            
            result = DepartmentService.remove_user_from_department_with_validation(
                admin_email, user_email, department
            )
            
            if result["success"]:
                return jsonify(result), 200
            else:
                return jsonify(result), 400
                
        except Exception as e:
            return jsonify({"error": f"Error removing user from department: {str(e)}"}), 500
    
    @staticmethod
    @auth_required
    def get_users_by_department(payload):
        try:
            department = request.args.get("department")
            if not department:
                return jsonify({"error": "department parameter is required"}), 400
            
            result = DepartmentService.get_users_by_department(department)
            
            if result["success"]:
                return jsonify(result), 200
            else:
                return jsonify(result), 400
                
        except Exception as e:
            return jsonify({"error": f"Error fetching users by department: {str(e)}"}), 500

    @staticmethod
    @superadmin_required
    def delete_department(payload):
        """Superadmin deletes a department and all its members"""
        try:
            data = request.get_json()
            if not data:
                return jsonify({"error": "No data provided"}), 400

            department_name = data.get("department_name")
            confirmation_name = data.get("confirmation_name")

            if not department_name or not confirmation_name:
                return jsonify({"error": "department_name and confirmation_name are required"}), 400

            # Verify that the confirmation name matches exactly
            if department_name != confirmation_name:
                return jsonify({"error": "Department name confirmation does not match. Please enter the exact department name."}), 400

            # Check if department exists (case-insensitive)
            all_departments = DepartmentMemberModel.get_all_departments()
            actual_department_name = None
            
            for existing_dept in all_departments:
                if existing_dept.lower() == department_name.lower():
                    actual_department_name = existing_dept
                    break
            
            if not actual_department_name:
                return jsonify({"error": f"Department '{department_name}' not found"}), 404

            # Check if department exists
            department_members = list(db.department_members.find({"department_name": actual_department_name}))
            if not department_members:
                return jsonify({"error": f"Department '{actual_department_name}' not found"}), 404

            # Delete all tasks associated with this department
            tasks_result = db.tasks.delete_many({"department": actual_department_name})
            tasks_deleted = tasks_result.deleted_count

            # Delete all department members
            members_result = db.department_members.delete_many({"department_name": actual_department_name})
            members_deleted = members_result.deleted_count
            
            if members_deleted > 0:
                return jsonify({
                    "success": True,
                    "message": f"Department '{actual_department_name}' deleted successfully. Removed {members_deleted} members and {tasks_deleted} tasks."
                }), 200
            else:
                return jsonify({"error": "Failed to delete department"}), 500

        except Exception as e:
            return jsonify({"error": f"Error deleting department: {str(e)}"}), 500
