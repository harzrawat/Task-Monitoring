import json
import logging
from pywebpush import webpush, WebPushException
from app.models.push_subscription_model import PushSubscriptionModel
from flask import current_app
from app.config import Config

logger = logging.getLogger(__name__)

class PushService:
    @staticmethod
    def get_vapid_keys():
        return {
            'private_key': Config.VAPID_PRIVATE_KEY,
            'public_key':Config.VAPID_PUBLIC_KEY,
            'subject': Config.VAPID_SUBJECT
        }
    
    @staticmethod
    def subscribe_user(user_email, subscription_data, timezone_info=None):
        try:
            subscription = PushSubscriptionModel.create_subscription(user_email, subscription_data, timezone_info)
            logger.info(f"Push subscription created/updated for user: {user_email}")
            return subscription
        except Exception as e:
            logger.error(f"Error creating push subscription for {user_email}: {str(e)}")
            raise e
    
    @staticmethod
    def unsubscribe_user(endpoint, user_email):
        """Unsubscribe a specific device by its endpoint."""
        try:
            result = PushSubscriptionModel.deactivate_subscription(endpoint, user_email)
            logger.info(f"Push subscription deactivated for endpoint: {endpoint}")
            return result.modified_count > 0
        except Exception as e:
            logger.error(f"Error deactivating push subscription for endpoint {endpoint}: {str(e)}")
            raise e
    
    @staticmethod
    def send_push_notification(user_email, notification_data):
        try:
            subscriptions = PushSubscriptionModel.get_subscriptions_for_user(user_email)
            if not subscriptions:
                logger.info(f"No active push subscriptions found for user: {user_email}")
                return False
            
            vapid_keys = PushService.get_vapid_keys()
            if not vapid_keys['private_key'] or not vapid_keys['public_key']:
                logger.error("VAPID keys not configured.")
                return False
            
            successful_sends = 0
            print(f"fetching subscriptions for user ${user_email}")
            for subscription in subscriptions:
                # Get timezone-specific message if provided
                message = notification_data.get('message', '')
                if 'timezone_message_callback' in notification_data:
                    timezone_info = PushSubscriptionModel.get_timezone_info_by_endpoint(
                        user_email, subscription['endpoint']
                    )
                    message = notification_data['timezone_message_callback'](timezone_info)
                
                payload = json.dumps({
                    "title": notification_data.get('title', 'New Notification'),
                    "body": message,
                    "icon": "/logo_black.svg",
                    "badge": "/logo_black.svg",
                    "tag": notification_data.get('_id', ''),
                    "data": {
                        "notification_id": notification_data.get('_id', ''),
                        "type": notification_data.get('type', ''),
                        "url": '/'
                    }
                })
                
                subscription_info = {
                    "endpoint": subscription['endpoint'],
                    "keys": subscription['keys']
                }
                
                try:
                    webpush(
                        subscription_info=subscription_info,
                        data=payload,
                        vapid_private_key=vapid_keys['private_key'],
                        vapid_claims={ "sub": vapid_keys['subject'] }
                    )
                    successful_sends += 1
                    print(f"Push notification sent successfully to user: {user_email} at endpoint: {subscription['endpoint']}")
                
                except WebPushException as e:

                    if e.response is not None and e.response.status_code in [404, 410]:
                        logger.error(f"Deactivating invalid subscription for endpoint: {subscription['endpoint']}")
                        PushSubscriptionModel.delete_subscription(user_email, subscription['endpoint'])
                    else:
                        print("e.response is None or status code not in [404, 410]")
            return successful_sends
            
        except Exception as e:
            print(f"Error sending push notifications to {user_email}: {str(e)}")
            return 0
    
    @staticmethod
    def get_user_subscription_status(user_email):
        subscriptions = PushSubscriptionModel.get_subscriptions_for_user(user_email)
        return bool(subscriptions)
    
