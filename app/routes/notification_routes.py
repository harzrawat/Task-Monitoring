# Using Socket Handlers for now to handle realtime events. It is just for backup in case of any issues with socket handlers.

from flask import Blueprint
# from app.controllers.notification_controller import NotificationController

notification_bp = Blueprint('notifications', __name__)

# notification_bp.route('/user/notifications', methods=['GET'])(NotificationController.get_notifications)
# notification_bp.route('/user/notifications/unread-count', methods=['GET'])(NotificationController.get_unread_count)
# notification_bp.route('/user/notifications/mark-read', methods=['POST'])(NotificationController.mark_notification_read)
# notification_bp.route('/user/notifications/mark-all-read', methods=['POST'])(NotificationController.mark_all_notifications_read)
# notification_bp.route('/user/notifications/<notification_id>', methods=['DELETE'])(NotificationController.delete_notification)
# notification_bp.route('/user/notifications/all', methods=['DELETE'])(NotificationController.delete_all_notifications)
