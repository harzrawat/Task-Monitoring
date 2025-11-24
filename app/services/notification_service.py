from app.models.notification_model import NotificationModel
from app.models.user_model import UserModel
from app.extensions import socketio
from app.services.push_service import PushService

class NotificationService:
    
    @staticmethod
    def get_user_notifications(user_email, limit=50, skip=0):
        """Get notifications for a user"""
        return NotificationModel.get_user_notifications(user_email, limit, skip)
    
    @staticmethod
    def get_unread_count(user_email):
        """Get unread notification count for a user"""
        return NotificationModel.get_unread_count(user_email)
    
    @staticmethod
    def mark_notification_read(notification_id, user_email):
        """Mark a notification as read"""
        result = NotificationModel.mark_as_read(notification_id, user_email)
        if result.modified_count > 0:
            # Emit updated unread count
            unread_count = NotificationModel.get_unread_count(user_email)
            socketio.emit('unread_count_updated', {'count': unread_count}, to=user_email)
        return result.modified_count > 0
    
    @staticmethod
    def mark_all_notifications_read(user_email):
        """Mark all notifications as read for a user"""
        result = NotificationModel.mark_all_as_read(user_email)
        if result.modified_count > 0:
            # Emit updated unread count (should be 0)
            socketio.emit('unread_count_updated', {'count': 0}, to=user_email)
        return result.modified_count

    @staticmethod
    def send_notifications(
        user_emails,
        notification_type,
        title,
        message_template,
        data=None,
        exclude_users=None,
        message_params=None,
        emit_realtime=True
    ):
        """
        Unified function to send notifications to multiple users

        Args:
            user_emails: List of user emails or single email
            notification_type: Type of notification
            title: Notification title
            message_template: Message template with placeholders
            data: Additional data
            exclude_users: Users to exclude from notifications
            message_params: Parameters for message formatting
            emit_realtime: Whether to emit real-time notifications
        """
        
        if isinstance(user_emails, str):
            user_emails = [user_emails]

        # to prevent double notification when bulk assigning tasks for self
        if notification_type == "bulk_assignment":
            if message_params['assigned_by'] == message_params['assigned_to']:
                user_emails.remove(message_params['assigned_by'])

        # Create notifications
        notifications = NotificationModel.create_notifications_for_users(
            user_emails=user_emails,
            notification_type=notification_type,
            title=title,
            message_template=message_template,
            data=data,
            exclude_users=exclude_users,
            message_params=message_params
        )

        # Emit real-time notifications and send push notifications
        if emit_realtime:
            for notification in notifications:
                user_email = notification["user_email"]

                # emiting WebSocket notification (for connected users)
                # socketio.emit('new_notification', notification, to=user_email)

                # Emit updated unread count
                unread_count = NotificationModel.get_unread_count(user_email)
                socketio.emit('unread_count_updated', {'count': unread_count}, to=user_email)

                # Also sending push notification (will only work if user has subscription and no active tab)
                # Push service will handle the logic of when to actually send
                PushService.send_push_notification(user_email, notification)

        return notifications



    @staticmethod
    def notify_bulk_task_assignment(assigned_tasks, assigned_to, assigned_by, assigned_by_name, reason, date_range):
        assigned_to_user = UserModel.get_user_by_email(assigned_to)
        assigned_to_name = assigned_to_user.get('name', assigned_to) if assigned_to_user else assigned_to

        data = {
            "task_count": len(assigned_tasks),
            "assigned_by": assigned_by,
            "assigned_by_name": assigned_by_name,
            "date_range": date_range,
            "reason": reason,
            "task_list": [{"task_id": task["task_id"], "title": task.get("title", f"Task #{task['task_id']}")} for task in assigned_tasks]
        }

        # Notify the user who received the bulk assignment
        user_notifications = NotificationService.send_notifications(
            user_emails=[assigned_to],
            notification_type="bulk_assignment",
            title="Multiple Tasks Assigned",
            message_template="You have been assigned {task_count} tasks by {assigned_by_name} for {date_range}",
            data=data,
            message_params={
                "task_count": len(assigned_tasks),
                "assigned_to_name": assigned_to_name,
                "assigned_to": assigned_to,
                "assigned_by_name": assigned_by_name,
                "assigned_by": assigned_by,
                "date_range": date_range
            }
        )

        # Notify admins about bulk assignment
        admin_data = {
            **data,
            "assigned_to": assigned_to,
            "assigned_to_name": assigned_to_name
        }

        admin_emails = [admin['email'] for admin in UserModel.get_all_users_with_role_admin()]
        admin_notifications = NotificationService.send_notifications(
            user_emails=admin_emails,
            notification_type="admin_bulk_assignment",
            title="Bulk Task Assignment (Admin)",
            message_template="{task_count} tasks assigned to {assigned_to_name}({assigned_to}) by {assigned_by_name}({assigned_by}) for {date_range}",
            data=admin_data,
            message_params={
                "task_count": len(assigned_tasks),
                "assigned_to_name": assigned_to_name,
                "assigned_to": assigned_to,
                "assigned_by_name": assigned_by_name,
                "assigned_by": assigned_by,
                "date_range": date_range
            }
        )

        return user_notifications + admin_notifications

    @staticmethod
    def delete_notification(notification_id, user_email):
        """Delete a specific notification for a user"""
        result = NotificationModel.delete_notification(notification_id, user_email)
        if result.deleted_count > 0:
            # Emit updated unread count
            unread_count = NotificationModel.get_unread_count(user_email)
            socketio.emit('unread_count_updated', {'count': unread_count}, to=user_email)
            # Emit notification deleted event
            socketio.emit('notification_deleted', {'notification_id': notification_id}, to=user_email)
        return result.deleted_count > 0

    @staticmethod
    def delete_all_notifications(user_email):
        result = NotificationModel.delete_all_user_notifications(user_email)
        if result.deleted_count > 0:
            # Emit updated unread count (should be 0)
            socketio.emit('unread_count_updated', {'count': 0}, to=user_email)
            # Emit all notifications cleared event
            socketio.emit('all_notifications_cleared', {}, to=user_email)
        return result.deleted_count

    @staticmethod
    def cleanup_old_notifications():
        """Manual cleanup of old notifications (TTL index handles automatic cleanup)"""
        return NotificationModel.cleanup_old_notifications()
