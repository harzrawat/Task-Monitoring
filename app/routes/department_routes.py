from flask import Blueprint
from app.controllers.department_controller import DepartmentController

department_bp = Blueprint("department", __name__)

department_bp.route("/admin/departments/create-and-assign", methods=["POST"])(DepartmentController.create_and_assign_department)
department_bp.route("/admin/departments/remove-user", methods=["POST"])(DepartmentController.remove_user_from_department)

department_bp.route("/departments/users", methods=["GET"])(DepartmentController.get_users_by_department)
department_bp.route("/departments/users/with-roles", methods=["GET"])(DepartmentController.get_users_with_department_roles)
