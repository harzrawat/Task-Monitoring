from app.extensions import db
from bson.codec_options import CodecOptions
from datetime import timezone


class TemporaryTaskModel:
    aware_collection = db.get_collection(
        "temporary_tasks",
        codec_options=CodecOptions(tz_aware=True, tzinfo=timezone.utc)
    )
    @staticmethod
    def create_temporary_task(task_data):
        result = db.temporary_tasks.insert_one(task_data)
        return result.inserted_id

    @staticmethod
    def get_temporary_tasks_assigned_to_user(user_email, department=None):
        query = {"assigned_to": user_email}
        if department:
            query["department"] = department
        temp_tasks = list(TemporaryTaskModel.aware_collection.find(query))
        return temp_tasks

    @staticmethod
    def get_temporary_tasks_assigned_by_user(user_email, department=None):
        query = {"assigned_by": user_email}
        if department:
            query["department"] = department
        temp_tasks = list(TemporaryTaskModel.aware_collection.find(query))
        return temp_tasks

    @staticmethod
    def update_temporary_assignment(obj_id, update_data):
        return db.temporary_tasks.update_one(
            {"_id": obj_id},
            {
                "$set": {
                    "assignment_start_date": update_data.get("assignment_start_date"),
                    "assignment_end_date": update_data.get("assignment_end_date"),
                    "reason": update_data.get("reason", "")
                }
            }
        )

    @staticmethod
    def get_temporary_task_by_obj_id(obj_id):
        return TemporaryTaskModel.aware_collection.find_one({"_id": obj_id})

    @staticmethod
    def delete_temporary_task(obj_id):
        return db.temporary_tasks.delete_one({"_id": obj_id})


    @staticmethod
    def get_all_temporary_tasks(department=None):
        query = {}
        if department:
            query["department"] = department
        return list(TemporaryTaskModel.aware_collection.find(query))
