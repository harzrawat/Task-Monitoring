from datetime import datetime as dt, timezone
from app.extensions import db
from bson.codec_options import CodecOptions
from datetime import timezone

class TaskModel:
    aware_collection = db.get_collection(
        "tasks",
        codec_options=CodecOptions(tz_aware=True, tzinfo=timezone.utc)
    )
    actions_aware_collection = db.get_collection(
        "actions",
        codec_options=CodecOptions(tz_aware=True, tzinfo=timezone.utc)
    )
    @staticmethod
    def generate_unique_task_id():
        """Generate a unique task ID based on current timestamp."""
        return dt.now(timezone.utc).strftime("%Y%m%d%H%M%S")

    
    @staticmethod
    def create_task(data):
        task_id = TaskModel.generate_unique_task_id()
        creation_date = data.get("customCreationDate")
        if creation_date:
            # Parsing the ISO string and convert to datetime with timezone.utc timezone
            created_at = dt.fromisoformat(creation_date.replace('Z', '+00:00')).astimezone(timezone.utc)
        else:
            # Default behavior - using current time as datetime object
            created_at = dt.now(timezone.utc)

        task = {
            "task_id": task_id,
            "title": data["title"],
            "description": data["description"],
            "related_info": data.get("related_info", ""),
            "exchange": data.get("exchange", ""),
            "department": data.get("department", ""),
            "success_failure_window": data["success_failure_window"],
            "assigned_to": data["assigned_to"],
            "created_by": data.get("created_by", ""),
            "created_at": created_at,
            "days": data.get("days", []),
            "repeat": data.get("repeat", True),
            "task_active_notification_sent": False,
        }

        result = db.tasks.insert_one(task)

        return {"task_id": task_id, "inserted_id": result.inserted_id}

    @staticmethod
    def get_all_tasks_by_user(user_email, department=None):
        query = {"assigned_to": user_email}
        if department:
            query["department"] = department
        return list(TaskModel.aware_collection.find(query))


    @staticmethod
    def get_all_tasks_simple(department=None):
        query = {}
        if department:
            query["department"] = department
        return list(TaskModel.aware_collection.find(query))

    @staticmethod
    def get_action_for_date(task_id, date_obj):
        # Handle both date objects and objects with .date() method
        if hasattr(date_obj, 'date'):
            date_str = date_obj.date().isoformat()
        else:
            # If date_obj is already a date object
            date_str = date_obj.isoformat()
            
        return TaskModel.actions_aware_collection.find_one({
            "task_id": task_id,
            "date": date_str
        })

    @staticmethod
    def create_action_for_date(task_id, date_action):
        # Handle both date objects and objects with .date() method
        if hasattr(date_action, 'date'):
            date_str = date_action.date().isoformat()
        else:
            # If date_action is already a date object
            date_str = date_action.isoformat()
            
        new_action = {
            "task_id": task_id,
            "date": date_str,
            "status": "pending",
            "comments": [],
            "status_trail": []
        }
        return db.actions.insert_one(new_action)

    @staticmethod
    def update_status(task_id, user_email, status, date_action):
        update_data = {
            "$set": {"status": status},
            "$push": {"status_trail": {"status": status, "email": user_email, "timestamp": dt.now(timezone.utc)}}
        }

        # Handle both date objects and objects with .date() method
        if hasattr(date_action, 'date'):
            date_str = date_action.date().isoformat()
        else:
            # If date_action is already a date object
            date_str = date_action.isoformat()

        return db.actions.update_one(
            {"task_id": task_id, "date": date_str},
            update_data,
            upsert=True
        )

    @staticmethod
    def add_comment(task_id, comment, date_action):
        
        comment["timestamp"] = dt.now(timezone.utc)

        try:
            # Handle both date objects and objects with .date() method
            if hasattr(date_action, 'date'):
                date_str = date_action.date().isoformat()
            else:
                # If date_action is already a date object
                date_str = date_action.isoformat()
                
            result = db.actions.update_one(
                {"task_id": task_id, "date": date_str},
                {"$push": {"comments": comment}},
                upsert=True
            )
            return result
        except Exception as e:
            print(f"Error adding comment: {e}")
            raise e


    @staticmethod
    def auto_skip_expired_task(task_id, date_action):
        # Handle both date objects and objects with .date() method
        if hasattr(date_action, 'date'):
            date_str = date_action.date().isoformat()
        else:
            # If date_action is already a date object
            date_str = date_action.isoformat()
            
        return db.actions.update_one(
            {"task_id": task_id, "date": date_str, "status": "pending"},
            {
                "$set": {"status": "missed"},
                "$push": {"status_trail": {"status": "missed", "email": "SYSTEM", "timestamp": dt.now(timezone.utc)}}
            }
        )

    @staticmethod
    def get_task_by_task_id(task_id):
        return TaskModel.aware_collection.find_one({"task_id": task_id})



    @staticmethod
    def update_task(task_id, update_data):
        """Update task fixed information in tasks collection """
        return db.tasks.update_one(
            {"task_id": task_id},
            {"$set": update_data}
        )

    @staticmethod
    def remove_user_from_assignment(task_id, user_email):
        """Remove a user from task's assigned_to array"""
        return db.tasks.update_one(
            {"task_id": task_id},
            {"$pull": {"assigned_to": user_email}}
        )

    @staticmethod
    def delete_task(task_id):        
        task_result = db.tasks.delete_one({"task_id": task_id})
        actions_result = db.actions.delete_many({"task_id": task_id})
        return {
            "task_deleted": task_result.deleted_count > 0,
            "actions_deleted": actions_result.deleted_count
        }

    @staticmethod
    def get_actions_by_date(date_action):
        """Get all actions for a specific date"""
        # Handle both date objects and objects with .date() method
        if hasattr(date_action, 'date'):
            date_str = date_action.date().isoformat()
        else:
            # If date_action is already a date object
            date_str = date_action.isoformat()
            
        return list(TaskModel.actions_aware_collection.find({"date": date_str}))
