# Using Socket Handlers for now to handle realtime events. It is just for backup in case of any issues with socket handlers.

# from flask import request, jsonify
# from app.services.notification_service import NotificationService
# from app.utils.auth_decorators import auth_required


# class NotificationController:
#     @staticmethod
#     @auth_required
#     def get_notifications(payload):
#         """Get notifications for the authenticated user"""
#         try:
#             user_email = payload['user']['email']
#             limit = int(request.args.get('limit', 50))
#             skip = int(request.args.get('skip', 0))
            
#             notifications = NotificationService.get_user_notifications(user_email, limit, skip)
#             print(notifications,"-----------=======######")
#             unread_count = NotificationService.get_unread_count(user_email)
#             for i in notifications:
#                 print(i[2])
            
#             return jsonify({
#                 'notifications': notifications,
#                 'unread_count': unread_count
#             }), 200
            
#         except Exception as e:
#             print("---------------------======$$$$")
#             return jsonify({'msg': f'Error fetching notifications: {str(e)}'}), 500

#     @staticmethod
#     @auth_required
#     def get_unread_count(payload):
#         """Get unread notification count for the authenticated user"""
#         try:
#             user_email = payload['user']['email']
#             unread_count = NotificationService.get_unread_count(user_email)
            
#             return jsonify({'unread_count': unread_count}), 200
            
#         except Exception as e:
#             return jsonify({'msg': f'Error fetching unread count: {str(e)}'}), 500

#     @staticmethod
#     @auth_required
#     def mark_notification_read(payload):
#         """Mark a specific notification as read"""
#         try:
#             user_email = payload['user']['email']
#             data = request.get_json()
#             notification_id = data.get('notification_id')
            
#             if not notification_id:
#                 return jsonify({'msg': 'notification_id is required'}), 400
            
#             success = NotificationService.mark_notification_read(notification_id, user_email)
            
#             if success:
#                 return jsonify({'msg': 'Notification marked as read'}), 200
#             else:
#                 return jsonify({'msg': 'Notification not found or already read'}), 404
            
#         except Exception as e:
#             return jsonify({'msg': f'Error marking notification as read: {str(e)}'}), 500

#     @staticmethod
#     @auth_required
#     def mark_all_notifications_read(payload):
#         """Mark all notifications as read for the authenticated user (used when closing notification section)"""
#         try:
#             user_email = payload['user']['email']

#             count = NotificationService.mark_all_notifications_read(user_email)

#             return jsonify({
#                 'msg': f'Marked {count} notifications as read',
#                 'count': count
#             }), 200

#         except Exception as e:
#             return jsonify({'msg': f'Error marking notifications as read: {str(e)}'}), 500

#     @staticmethod
#     @auth_required
#     def delete_notification(payload, notification_id):
#         """Delete a specific notification for the authenticated user"""
#         try:
#             user_email = payload['user']['email']

#             success = NotificationService.delete_notification(notification_id, user_email)

#             if success:
#                 return jsonify({'msg': 'Notification deleted successfully'}), 200
#             else:
#                 return jsonify({'msg': 'Notification not found'}), 404

#         except Exception as e:
#             return jsonify({'msg': f'Error deleting notification: {str(e)}'}), 500

#     @staticmethod
#     @auth_required
#     def delete_all_notifications(payload):
#         """Delete all notifications for the authenticated user"""
#         try:
#             user_email = payload['user']['email']

#             count = NotificationService.delete_all_notifications(user_email)

#             return jsonify({
#                 'msg': f'Deleted {count} notifications',
#                 'count': count
#             }), 200

#         except Exception as e:
#             return jsonify({'msg': f'Error deleting notifications: {str(e)}'}), 500
