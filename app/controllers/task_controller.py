from flask import request, jsonify
from app.services.task_service import TaskService
from app.utils.auth_decorators import admin_required, auth_required #, admin_or_user_required

class TaskController:

    @staticmethod
    @admin_required
    def create_task(payload):
        data = request.json
        if not data:
            return jsonify({"error": "No data provided"}), 400

        try:
            result = TaskService.create_task(data, payload["user"]["email"])
            return jsonify({"message": result["message"], "task_id": result["task_id"]}), 201
        except ValueError as e:
            return jsonify({"error": str(e)}), 400
        except Exception as e:
            return jsonify({"error": f"Error creating task: {str(e)}"}), 500

    @staticmethod
    @admin_required
    def get_all_tasks(payload):
        try:
            department = request.args.get('department')
            tasks = TaskService.get_all_tasks(department=department)
            return jsonify(tasks), 200
        except Exception as e:
            return jsonify({"msg": f"Error fetching tasks: {str(e)}"}), 500

    @staticmethod
    @admin_required
    def get_users_for_assignment(payload):
        try:
            department = request.args.get('department')
            users = TaskService.get_users_for_assignment(department=department)
            return jsonify(users), 200
        except Exception as e:
            return jsonify({"msg": f"Error fetching users: {str(e)}"}), 500

    @staticmethod
    @auth_required
    def get_users_for_user_assignment(payload):
        """Get all users for task assignment dropdown (User access), when assigning task temporarily to another user"""
        try:
            users = TaskService.get_users_for_assignment()
            return jsonify(users), 200
        except Exception as e:
            return jsonify({"msg": f"Error fetching users: {str(e)}"}), 500

    @staticmethod
    @auth_required
    def update_task_status(payload):
        """Unified method to update task status - accessible by both admin and users"""
        data = request.json
        if not data or "task_id" not in data or "status" not in data:
            return jsonify({"msg": "task_id and status are required"}), 400

        try:
            message = TaskService.update_task_status(payload["user"]["email"], data["task_id"], data["status"])
            return jsonify({"message": message}), 200
        except ValueError as e:
            return jsonify({"msg": str(e)}), 400
        except Exception as e:
            return jsonify({"msg": f"Error updating task status: {str(e)}"}), 500

    @staticmethod
    @auth_required
    def add_comment(payload):
        """Unified method to add comment to task - accessible by both admin and users"""
        data = request.json
        if not data or "task_id" not in data or "text" not in data:
            return jsonify({"msg": "task_id and text are required"}), 400

        try:
            message = TaskService.add_comment_to_task(payload["user"]["email"], data["task_id"], data["text"])
            return jsonify({"message": message}), 200
        except ValueError as e:
            return jsonify({"msg": str(e)}), 400
        except Exception as e:
            return jsonify({"msg": f"Error adding comment: {str(e)}"}), 500

    @staticmethod
    @admin_required
    def update_task(payload, task_id):
        if not task_id:
            return jsonify({"error": "Task ID is required"}), 400

        data = request.get_json()
        if not data:
            return jsonify({"error": "No data provided"}), 400

        try:
            message = TaskService.update_task(task_id, data)
            return jsonify({"message": message}), 200
        except ValueError as e:
            return jsonify({"error": str(e)}), 400
        except Exception as e:
            return jsonify({"error": f"Error updating task: {str(e)}"}), 500

    @staticmethod
    @admin_required
    def delete_task(payload, task_id):
        """Delete task from both tasks as well as action collection for that task_id"""
        if not task_id:
            return jsonify({"error": "Task ID is required"}), 400

        try:
            message = TaskService.delete_task(task_id)
            return jsonify({"message": message}), 200
        except ValueError as e:
            return jsonify({"error": str(e)}), 400
        except Exception as e:
            return jsonify({"error": f"Error deleting task: {str(e)}"}), 500

    @staticmethod
    @auth_required
    def get_user_tasks(payload):
        try:
            department = request.args.get('department')
            tasks = TaskService.get_user_tasks(payload["user"]["email"], department)
            return jsonify(tasks), 200
        except Exception as e:
            return jsonify({"error": f"Error fetching user tasks: {str(e)}"}), 500

    @staticmethod
    @admin_required
    def get_tasks_by_date(payload):
        """Get all tasks for a specific date (Admin only), used for history fetching now"""
        date_str = request.args.get('date')
        department = request.args.get('department')
        if not date_str or not department:
            return jsonify({"msg": "Date and department parameters are required"}), 400

        try:
            tasks = TaskService.get_tasks_by_date(date_str, department=department)
            return jsonify(tasks), 200
        except ValueError as e:
            return jsonify({"msg": str(e)}), 400
        except Exception as e:
            return jsonify({"msg": f"Error fetching tasks by date: {str(e)}"}), 500
