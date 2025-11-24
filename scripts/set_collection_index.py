"""
Database indexing script for all collections
Run this script to create necessary indexes for optimal database performance
"""

import os
import sys
from pymongo import MongoClient, ASCENDING, DESCENDING
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def get_mongo_connection():
    """Get MongoDB connection using environment variable"""
    mongo_uri = os.getenv("MONGO_URI")
    if not mongo_uri:
        raise ValueError("MONGO_URI environment variable not found")
    
    try:
        client = MongoClient(mongo_uri)
        # Test connection
        client.admin.command('ping')
        print("✅ Successfully connected to MongoDB")
        return client, mongo_uri
    except Exception as e:
        print(f"❌ Failed to connect to MongoDB: {e}")
        sys.exit(1)

def create_notification_indexes(db):
    """Create indexes for notifications collection"""
    print("\n📊 Creating indexes for notifications collection...")
    
    notifications_collection = db.notifications
    
    try:
        # Index for user_email (most common query)
        notifications_collection.create_index([("user_email", ASCENDING)])
        print("✅ Created index on user_email")
        
        # Compound index for user_email and read status (for unread count queries)
        notifications_collection.create_index([
            ("user_email", ASCENDING),
            ("read", ASCENDING)
        ])
        print("✅ Created compound index on user_email + read")
        
        # Index for created_at (for sorting by date)
        notifications_collection.create_index([("created_at", DESCENDING)])
        print("✅ Created index on created_at")
        
        # Compound index for user_email and created_at (for user's notifications sorted by date)
        notifications_collection.create_index([
            ("user_email", ASCENDING),
            ("created_at", DESCENDING)
        ])
        print("✅ Created compound index on user_email + created_at")
        
        # Index for expires_at (for cleanup operations)
        notifications_collection.create_index([("expires_at", ASCENDING)])
        print("✅ Created index on expires_at")
        
        # TTL index for automatic cleanup of expired notifications
        try:
            notifications_collection.create_index([("expires_at", ASCENDING)], expireAfterSeconds=0)
            print("✅ Created TTL index on expires_at for automatic cleanup")
        except Exception as ttl_error:
            if "IndexOptionsConflict" in str(ttl_error):
                print("⚠️  TTL index already exists (this is fine)")
            else:
                raise ttl_error
        
        print("✅ All notification indexes created successfully!")
        
    except Exception as e:
        print(f"❌ Error creating notification indexes: {e}")
        return False
    
    return True

def create_department_members_indexes(db):
    """Create indexes for department_members collection"""
    print("\n👥 Creating indexes for department_members collection...")
    
    department_members_collection = db.department_members
    
    try:
        # Compound index for email and department_name
        department_members_collection.create_index([
            ("email", ASCENDING),
            ("department_name", ASCENDING)
        ])
        print("✅ Created compound index on email + department_name")
        
        # Individual index on email for fast user lookups
        department_members_collection.create_index([("email", ASCENDING)])
        print("✅ Created index on email")
        
        # Individual index on department_name for department-based queries
        department_members_collection.create_index([("department_name", ASCENDING)])
        print("✅ Created index on department_name")
        
        print("✅ All department_members indexes created successfully!")
        
    except Exception as e:
        print(f"❌ Error creating department_members indexes: {e}")
        return False
    
    return True

def create_tasks_indexes(db):
    """Create indexes for tasks collection"""
    print("\n📋 Creating indexes for tasks collection...")
    
    tasks_collection = db.tasks
    
    try:
        # Index for task_id (primary identifier)
        tasks_collection.create_index([("task_id", ASCENDING)], unique=True)
        print("✅ Created unique index on task_id")
        
        # Additional useful indexes for task queries
        tasks_collection.create_index([("assigned_to", ASCENDING)])
        print("✅ Created index on assigned_to")
        
        tasks_collection.create_index([("department", ASCENDING)])
        print("✅ Created index on department")
        
        tasks_collection.create_index([("status", ASCENDING)])
        print("✅ Created index on status")
        
        tasks_collection.create_index([("created_at", DESCENDING)])
        print("✅ Created index on created_at")
        
        print("✅ All tasks indexes created successfully!")
        
    except Exception as e:
        print(f"❌ Error creating tasks indexes: {e}")
        return False
    
    return True

def create_unavailable_users_indexes(db):
    """Create indexes for unavailable_users collection"""
    print("\n🚫 Creating indexes for unavailable_users collection...")
    
    unavailable_users_collection = db.unavailable_users
    
    try:
        # Index for user_email (primary query field)
        unavailable_users_collection.create_index([("user_email", ASCENDING)])
        print("✅ Created index on user_email")
        
        # Index for start_date for date-based queries
        unavailable_users_collection.create_index([("start_date", ASCENDING)])
        print("✅ Created index on start_date")
        
        # Index for end_date for date-based queries
        unavailable_users_collection.create_index([("end_date", ASCENDING)])
        print("✅ Created index on end_date")
        
        # Compound index for user_email and date range queries
        unavailable_users_collection.create_index([
            ("user_email", ASCENDING),
            ("start_date", ASCENDING),
            ("end_date", ASCENDING)
        ])
        print("✅ Created compound index on user_email + start_date + end_date")
        
        print("✅ All unavailable_users indexes created successfully!")
        
    except Exception as e:
        print(f"❌ Error creating unavailable_users indexes: {e}")
        return False
    
    return True

def create_users_indexes(db):
    """Create indexes for users collection"""
    print("\n👤 Creating indexes for users collection...")
    
    users_collection = db.users
    
    try:
        # Index for email (primary identifier)
        users_collection.create_index([("email", ASCENDING)], unique=True)
        print("✅ Created unique index on email")
        
        # Additional useful indexes for user queries
        users_collection.create_index([("role", ASCENDING)])
        print("✅ Created index on role")
        
        users_collection.create_index([("department", ASCENDING)])
        print("✅ Created index on department")
        
        users_collection.create_index([("is_active", ASCENDING)])
        print("✅ Created index on is_active")
        
        users_collection.create_index([("created_at", DESCENDING)])
        print("✅ Created index on created_at")
        
        print("✅ All users indexes created successfully!")
        
    except Exception as e:
        print(f"❌ Error creating users indexes: {e}")
        return False
    
    return True

def verify_all_indexes(db):
    """Verify that all indexes were created correctly"""
    print("\n🔍 Verifying all indexes...")
    
    collections = ['notifications', 'department_members', 'tasks', 'unavailable_users', 'users']
    
    try:
        for collection_name in collections:
            if collection_name in db.list_collection_names():
                collection = db[collection_name]
                indexes = list(collection.list_indexes())
                
                print(f"\n📋 Found {len(indexes)} indexes in {collection_name} collection:")
                for idx in indexes:
                    print(f"   - {idx['name']}: {idx.get('key', {})}")
            else:
                print(f"\n⚠️  Collection '{collection_name}' does not exist yet")
        
        return True
        
    except Exception as e:
        print(f"❌ Error verifying indexes: {e}")
        return False

def main():
    """Main function to create all database indexes"""
    print("🚀 Starting Database Index Creation for All Collections")
    print("=" * 70)
    
    # Get database connection
    client, mongo_uri = get_mongo_connection()
    
    # Get database name from URI or use default
    if mongo_uri and '/' in mongo_uri:
        db_name = mongo_uri.split('/')[-1].split('?')[0]
    else:
        db_name = "task_management"  # Default database name
    
    db = client[db_name]
    print(f"📂 Using database: {db_name}")
    
    try:
        success_count = 0
        total_collections = 5
        
        # Create notification indexes
        if create_notification_indexes(db):
            success_count += 1
        
        # Create department_members indexes
        if create_department_members_indexes(db):
            success_count += 1
        
        # Create tasks indexes
        if create_tasks_indexes(db):
            success_count += 1
        
        # Create unavailable_users indexes
        if create_unavailable_users_indexes(db):
            success_count += 1
        
        # Create users indexes
        if create_users_indexes(db):
            success_count += 1
        
        print(f"\n📊 Index creation summary: {success_count}/{total_collections} collections processed successfully")
        
        if success_count == total_collections:
            print("✅ All index creation completed successfully!")
        else:
            print("⚠️  Some index creation failed!")
        
        # Verify indexes
        if verify_all_indexes(db):
            print("\n✅ Index verification completed successfully!")
        else:
            print("\n❌ Index verification failed!")
            
        print("\n🎉 Database indexing setup completed!")
        print("📝 Summary of indexes created:")
        print("   📊 Notifications: user_email, compound indexes, TTL cleanup")
        print("   👥 Department Members: email + department_name compound index")
        print("   📋 Tasks: task_id (unique), assigned_to, department, status")
        print("   🚫 Unavailable Users: user_email, date range indexes")
        print("   👤 Users: email (unique), role, department, is_active")
        
    except Exception as e:
        print(f"\n❌ Unexpected error: {e}")
        sys.exit(1)
    
    finally:
        client.close()
        print("\n🔌 Database connection closed")

if __name__ == "__main__":
    main()
