from flask import Blueprint
from app.controllers.task_controller import TaskController
from app.controllers.temporary_task_controller import TemporaryTaskController
from app.controllers.auth_controller import AuthController
from app.controllers.user_controller import UserController

user_bp = Blueprint("user", __name__)
@user_bp.route("/user/profile", methods=["GET"])
def get_user_profile():
    return AuthController.get_user_profile()

user_bp.route("/user/data", methods=["GET"])(UserController.get_user_data)

# Use the new combined task method that includes both regular and temporary tasks
user_bp.route("/user/tasks", methods=["GET"])(TaskController.get_user_tasks)
user_bp.route("/user/tasks/update-status", methods=["POST"])(TaskController.update_task_status)
user_bp.route("/user/tasks/comment", methods=["POST"])(TaskController.add_comment)

# User list for task assignment
user_bp.route("/user/users", methods=["GET"])(TaskController.get_users_for_user_assignment)

# Temporary task assignment routes
user_bp.route("/user/tasks/assign-temporarily", methods=["POST"])(TemporaryTaskController.assign_task_temporarily)

# Temporary task management routes
user_bp.route("/user/temporary-tasks/my-tasks", methods=["GET"])(TemporaryTaskController.get_user_temporary_tasks)
user_bp.route("/user/temporary-tasks/update-assignment", methods=["PUT"])(TemporaryTaskController.update_temporary_assignment)
user_bp.route("/user/temporary-tasks/delete-assignment", methods=["DELETE"])(TemporaryTaskController.delete_temporary_assignment)

user_bp.route("/user/mark-unavailable", methods=["POST"])(UserController.mark_unavailable)
