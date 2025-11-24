from datetime import datetime as dt, timezone, timedelta
from app.extensions import db
from bson import ObjectId


GMT = timezone.utc

class NotificationModel:
    
    @staticmethod
    def create_notification(user_email, notification_type, title, message, data=None):
        notification = {
            "user_email": user_email,
            "type": notification_type,
            "title": title,
            "message": message,
            "data": data or {},
            "read": False,
            "created_at": dt.now(timezone.utc),
            "expires_at": (dt.now(timezone.utc) + timedelta(days=15))  # Auto-cleanup after 15 days
        }
        
        result = db.notifications.insert_one(notification)
        notification["_id"] = str(result.inserted_id)
        return notification
    
    @staticmethod
    def get_user_notifications(user_email, limit=50, skip=0):
        notifications = list(db.notifications.find(
            {"user_email": user_email},
            {"_id": 1, "type": 1, "title": 1, "message": 1, "data": 1, "read": 1, "created_at": 1}
        ).sort("created_at", -1).limit(limit).skip(skip))
        
        for notification in notifications:
            notification["_id"] = str(notification["_id"])
            if "created_at" in notification and isinstance(notification["created_at"], dt):
                notification["created_at"] = notification["created_at"].isoformat()

        print(len(notifications))
            
        return notifications
    
    @staticmethod
    def get_unread_count(user_email):
        return db.notifications.count_documents({
            "user_email": user_email,
            "read": False
        })
    
    @staticmethod
    def mark_as_read(notification_id, user_email):
        return db.notifications.update_one(
            {"_id": ObjectId(notification_id), "user_email": user_email},
            {"$set": {"read": True}}
        )
    
    @staticmethod
    def mark_all_as_read(user_email):
        return db.notifications.update_many(
            {"user_email": user_email, "read": False},
            {"$set": {"read": True}}
        )
    
    @staticmethod
    def cleanup_old_notifications():
        """Manual cleanup of old notifications (TTL index handles automatic cleanup)"""
        return db.notifications.delete_many({
            "expires_at": {"$lt": dt.now(timezone.utc)}
        })

    @staticmethod
    def delete_notification(notification_id, user_email):
        return db.notifications.delete_one({
            "_id": ObjectId(notification_id),
            "user_email": user_email
        })

    @staticmethod
    def delete_all_user_notifications(user_email):
        return db.notifications.delete_many({
            "user_email": user_email
        })

    @staticmethod
    def create_notifications_for_users(
        user_emails,
        notification_type,
        title,
        message_template,
        data=None,
        exclude_users=None,
        message_params=None
    ):
        """
        Unified function to create notifications for multiple users

        Args:
            user_emails: List of user emails to notify
            notification_type: Type of notification (task_assignment, task_status_change, etc.)
            title: Notification title
            message_template: Message template with placeholders
            data: Additional data to store with notification
            exclude_users: List of user emails to exclude (for self-exclusion)
            message_params: Dict of parameters to format message template
        """
        notifications_created = []
        exclude_users = exclude_users or []
        message_params = message_params or {}

        if isinstance(user_emails, str):
            user_emails = [user_emails]

        for user_email in user_emails:
            if user_email not in exclude_users:
                try:
                    formatted_message = message_template.format(**message_params)
                except KeyError as e:
                    # Fallback to template if formatting fails
                    formatted_message = message_template

                notification = NotificationModel.create_notification(
                    user_email=user_email,
                    notification_type=notification_type,
                    title=title,
                    message=formatted_message,
                    data=data
                )
                notifications_created.append(notification)

        return notifications_created


