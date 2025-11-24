from app.extensions import db

class DepartmentMemberModel:

    @staticmethod
    def add_member(email, department_name, role):
        """Adds a new member to a department with a specific role."""
        member = {
            "email": email,
            "department_name": department_name,
            "role": role
        }
        return db.department_members.insert_one(member)

    @staticmethod
    def get_member(email, department_name):
        """Retrieves a member's role in a specific department."""
        return db.department_members.find_one({"email": email, "department_name": department_name})

    @staticmethod
    def get_user_roles(email):
        """Retrieves all department roles for a given user."""
        return list(db.department_members.find({"email": email}, {"_id": 0}))
    
    @staticmethod
    def is_superadmin(email):
        superadmin_record = db.department_members.find_one({
            "email": email, 
            "role": "superadmin", 
            "department_name": None
        })
        return superadmin_record is not None
    
    @staticmethod
    def get_all_departments():
        """Get all unique department names"""
        return db.department_members.distinct("department_name", {"department_name": {"$ne": None}})

    @staticmethod
    def get_department_members(department_name):
        """Retrieves all members of a specific department."""
        return list(db.department_members.find({"department_name": department_name}))

    @staticmethod
    def remove_member(email, department_name):
        """Removes a member from a department."""
        return db.department_members.delete_one({"email": email, "department_name": department_name})

    @staticmethod
    def get_admins_by_department(department_name):
        return list(db.department_members.find(
            {"role": "admin", "department_name": department_name}
        ))
    
    @staticmethod
    def get_super_admins():
        return list(db.department_members.find(
            {"role": "superadmin"},
            {"email": 1, "_id": 0}
        ))
