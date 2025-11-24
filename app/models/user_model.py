from app.extensions import db
class UserModel:

    @staticmethod
    def get_user_by_email(email):
        return db.users.find_one({"email": email})

    @staticmethod
    def create_user(email, name, flag="pending"):
        user = {
            "email": email,
            "name": name,
            "flag": flag,
            "departments": []
        }
        return db.users.insert_one(user)

    @staticmethod
    def update_user_flag(email, flag):
        """Update user flag (pending/active/suspend)"""
        return db.users.update_one(
            {"email": email},
            {"$set": {"flag": flag}}
        )

    @staticmethod
    def get_all_users_with_flag_active():
        return list(db.users.find(
            {"flag": "active"},
            {"_id": 0, "email": 1, "name": 1, "flag": 1, "departments": 1}
        ))
    
    @staticmethod
    def get_all_users():
        return list(db.users.find(
            {},
            {"_id": 0, "email": 1, "name": 1, "flag": 1, "departments": 1}
        ))

    @staticmethod
    def delete_user(email):
        return db.users.delete_one({"email": email})
    
    @staticmethod
    def create_unavailable_users(data):
        return db.unavailable_users.insert_one(data)
        
    @staticmethod
    def get_all_unavailable_users():
        """Get all unavailable user requests"""
        unavailable_users = list(db.unavailable_users.find({}))
        # Convert ObjectId to string for JSON serialization
        for user in unavailable_users:
            user['_id'] = str(user['_id'])
        return unavailable_users
    
    @staticmethod
    def get_unavailable_user_by_email(user_email):
        user = db.unavailable_users.find_one({"user_email": user_email})
        return user

    
    @staticmethod
    def delete_unavailable_user(user_email):
        return db.unavailable_users.delete_one({"user_email": user_email})
    
    @staticmethod
    def add_department_to_user(email, department):
        """Add a department to user's departments array"""
        return db.users.update_one(
            {"email": email},
            {"$addToSet": {"departments": department}}
        )

    @staticmethod
    def remove_department_from_user(email, department):
        """Remove a department from user's departments array"""
        return db.users.update_one(
            {"email": email},
            {"$pull": {"departments": department}}
        )

    @staticmethod
    def get_users_by_department(department):
        """Get all users in a specific department"""
        return list(db.users.find(
            {"departments": department, "flag": "active"},
            {"_id": 0, "email": 1, "name": 1, "departments": 1}
        ))
