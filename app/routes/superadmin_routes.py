from flask import Blueprint
from app.controllers.superadmin_controller import SuperAdminController
from app.controllers.department_controller import DepartmentController

superadmin_bp = Blueprint("superadmin", __name__)

# Department management routes
superadmin_bp.route("/superadmin/departments", methods=["GET"])(DepartmentController.superadmin_get_all_departments)
superadmin_bp.route("/superadmin/departments/delete", methods=["DELETE"])(DepartmentController.delete_department)
superadmin_bp.route("/superadmin/users/for-admin-assignment", methods=["GET"])(SuperAdminController.get_users_for_admin_assignment)

# Admin role management routes
superadmin_bp.route("/superadmin/assign-admin", methods=["POST"])(SuperAdminController.assign_department_admin)
superadmin_bp.route("/superadmin/remove-admin", methods=["POST"])(SuperAdminController.remove_department_admin)

# User role management routes
superadmin_bp.route("/superadmin/users/update-role", methods=["POST"])(SuperAdminController.update_user_department_role)

# System statistics
superadmin_bp.route("/superadmin/stats", methods=["GET"])(SuperAdminController.get_system_stats)


