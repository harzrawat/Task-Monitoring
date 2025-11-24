"""
Script to create a super admin user in the department_members collection.
Usage: python make_superadmin.py <email_id>
"""

import sys
import os
from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.errors import DuplicateKeyError

def load_config():
    load_dotenv()
    mongo_uri = os.getenv("MONGO_URI")
    approved_domain = os.getenv("APPROVED_DOMAIN")
    
    if not mongo_uri:
        raise ValueError("MONGO_URI not found in .env file")
    if not approved_domain:
        raise ValueError("APPROVED_DOMAIN not found in .env file")
    
    return mongo_uri, approved_domain

def create_superadmin(email):
    try:
        # Load MongoDB URI and approved domain from .env
        mongo_uri, approved_domain = load_config()
        
        # Validate email domain
        if not email.endswith(approved_domain):
            print(f" Error: Email must be from {approved_domain} domain.")
            print(f"   Provided email: {email}")
            print(f"   Required domain: {approved_domain}")
            return False
        
        # Connect to MongoDB
        client = MongoClient(mongo_uri)
        db = client.get_default_database()
        
        # Check if user exists in users collection
        user = db.users.find_one({"email": email})
        if not user:
            print(f" Error: User with email '{email}' not found in users collection.")
            print("Please ensure the user exists in the users collection before making them a super admin.")
            return False
        
        # Check if user is already a super admin
        existing_superadmin = db.department_members.find_one({
            "email": email,
            "role": "superadmin",
            "department_name": None
        })
        
        if existing_superadmin:
            print(f"  Warning: User '{email}' is already a super admin.")
            return True
        
        # Check for existing department-specific roles
        existing_roles = list(db.department_members.find({"email": email}))
        
        if existing_roles:
            print(f"📋 Found existing roles for user '{email}':")
            for role in existing_roles:
                dept = role.get('department_name', 'No Department')
                role_type = role.get('role', 'Unknown')
                print(f"   - {role_type} in {dept}")
            
            # Remove all existing department-specific roles
            delete_result = db.department_members.delete_many({"email": email})
            print(f"🗑️  Removed {delete_result.deleted_count} existing role(s)")
        
        # Create super admin entry
        superadmin_entry = {
            "email": email,
            "department_name": None,  # Superadmins have no specific department
            "role": "superadmin"
        }
        
        # Insert into department_members collection
        result = db.department_members.insert_one(superadmin_entry)
        
        if result.inserted_id:
            print(f"✅ Successfully created super admin for user: {email}")
            print(f"   Inserted ID: {result.inserted_id}")
            if existing_roles:
                print(f"   Note: Previous department-specific roles have been removed")
                print(f"   Super admins have access to all departments by default")
            return True
        else:
            print(f" Failed to create super admin for user: {email}")
            return False
            
    except DuplicateKeyError:
        print(f" Error: User '{email}' is already a super admin (duplicate key error).")
        return False
    except Exception as e:
        print(f" Error creating super admin: {str(e)}")
        return False
    finally:
        if 'client' in locals():
            client.close()

def main():
    """Main function to handle command line arguments and execute the script"""
    if len(sys.argv) != 2:
        print("Usage: python make_superadmin.py <email_id>")
        print("Example: python make_superadmin.py admin@mathisys-india.com")
        print("Note: Email must be from the approved domain '@mathisys-india.com' ")
        sys.exit(1)
    
    email = sys.argv[1].strip()
    
    # Basic email validation
    if not email or '@' not in email:
        print(" Error: Please provide a valid email address.")
        sys.exit(1)
    
    print(f"🔧 Creating super admin for: {email}")
    print("=" * 50)
    print(f"📧 Validating email domain...")
    
    success = create_superadmin(email)
    
    if success:
        print("=" * 50)
        print(" Super admin creation completed successfully!")
    else:
        print("=" * 50)
        print(" Super admin creation failed!")
        sys.exit(1)

if __name__ == "__main__":
    main()
