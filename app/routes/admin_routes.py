from flask import Blueprint
from app.controllers.admin_controller import AdminController
from app.controllers.task_controller import TaskController
from app.controllers.temporary_task_controller import TemporaryTaskController

admin_bp = Blueprint("admin", __name__)

# Task management routes
admin_bp.route("/admin/tasks/create", methods=["POST"])(TaskController.create_task)
admin_bp.route("/admin/tasks", methods=["GET"])(TaskController.get_all_tasks)
admin_bp.route("/admin/tasks/by-date", methods=["GET"])(TaskController.get_tasks_by_date)
admin_bp.route("/admin/users", methods=["GET"])(TaskController.get_users_for_assignment)
admin_bp.route("/admin/tasks/update-status", methods=["POST"])(TaskController.update_task_status)
admin_bp.route("/admin/tasks/comment", methods=["POST"])(TaskController.add_comment)
admin_bp.route("/admin/tasks/<task_id>", methods=["PUT"])(TaskController.update_task)
admin_bp.route("/admin/tasks/<task_id>", methods=["DELETE"])(TaskController.delete_task)

admin_bp.route("/admin/temporary-tasks", methods=["GET"])(TemporaryTaskController.get_all_temporary_tasks_admin)

admin_bp.route("/admin/scheduled-tasks", methods=["GET"])(AdminController.get_scheduled_tasks)

admin_bp.route("/admin/users/all", methods=["GET"])(AdminController.get_all_users)
admin_bp.route("/admin/users/update-flag", methods=["POST"])(AdminController.update_user_flag)
admin_bp.route("/admin/users/update-role", methods=["POST"])(AdminController.update_user_department_role)

admin_bp.route("/admin/unavailable-users", methods=["GET"])(AdminController.get_unavailable_users)
admin_bp.route("/admin/unavailable-users/assign", methods=["POST"])(AdminController.assign_tasks_for_unavailable_user)
admin_bp.route("/admin/unavailable-users/decline", methods=["POST"])(AdminController.decline_unavailable_user_request)

admin_bp.route("/admin/approve-user/<token>", methods=["GET"])(AdminController.approve_user_via_email)
admin_bp.route("/admin/reject-user/<token>", methods=["GET"])(AdminController.reject_user_via_email)
