from flask import request, jsonify
from app.services.temporary_task_service import TemporaryTaskService
from app.utils.auth_decorators import auth_required, admin_required


class TemporaryTaskController:
    @staticmethod
    @auth_required
    def assign_task_temporarily(payload):
        """Assign a task temporarily to another user"""
        data = request.get_json()
        print(f"DEBUG: Controller received data: {data}")
        print(f"DEBUG: Controller payload: {payload}")
        
        if not data:
            print("DEBUG: No data provided")
            return jsonify({"error": "No data provided"}), 400

        result = TemporaryTaskService.assign_task_temporarily(
            payload["user"]["email"],
            data
        )

        if result["success"]:
            return jsonify({
                "message": "Task assigned successfully"
            }), 201
        else:
            return jsonify({"error": result["error"]}), 400

    @staticmethod
    @auth_required
    def get_user_temporary_tasks(payload):
        # Optional department filtering for user view
        department = request.args.get('department')
        result = TemporaryTaskService.get_user_temporary_tasks(payload["user"]["email"], department=department)

        if result["success"]:
            return jsonify(result["tasks"]), 200
        else:
            return jsonify({"error": result["error"]}), 500


    @staticmethod
    @auth_required
    def update_temporary_assignment(payload):
        data = request.get_json()
        if not data or 'task_id' not in data:
            return jsonify({"error": "Missing task_id"}), 400

        result = TemporaryTaskService.update_temporary_assignment(
            data['task_id'],  # This is the ObjectId string from frontend
            data
        )

        if result["success"]:
            return jsonify({"message": result["message"]}), 200
        else:
            return jsonify({"error": result["error"]}), 400

    @staticmethod
    @auth_required
    def delete_temporary_assignment(payload):
        data = request.get_json()
        if not data or 'obj_id' not in data:
            return jsonify({"error": "Missing task_id"}), 400

        result = TemporaryTaskService.delete_temporary_assignment(
            data['obj_id']  # ObjectId in string format
        )

        if result["success"]:
            return jsonify({"message": result["message"]}), 200
        else:
            return jsonify({"error": result["error"]}), 400


    @staticmethod
    @admin_required
    def get_all_temporary_tasks_admin(payload):
        # Optional department filtering for admin view
        department = request.args.get('department')
        result = TemporaryTaskService.get_all_temporary_tasks(department=department)

        if result["success"]:
            return jsonify(result["tasks"]), 200
        else:
            return jsonify({"error": result["error"]}), 500
