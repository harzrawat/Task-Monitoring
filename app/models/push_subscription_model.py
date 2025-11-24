from datetime import datetime as dt, timezone, timedelta
from app.extensions import db

class PushSubscriptionModel:
    
    @staticmethod
    def create_subscription(user_email, subscription_data, timezone_info=None):
        endpoint = subscription_data.get('endpoint')
        subscription = {
            "user_email": user_email,
            "endpoint": endpoint,
            "keys": {
                "p256dh": subscription_data.get('keys', {}).get('p256dh'),
                "auth": subscription_data.get('keys', {}).get('auth')
            },
            "created_at": dt.now(timezone.utc),
            "updated_at": dt.now(timezone.utc),
            "active": True,
            "timezone_info": timezone_info or {
                "timezone": "UTC",
                "offset": 0
            }
        }
        
        # Use endpoint as the unique identifier to support multiple devices per user
        result = db.push_subscriptions.update_one(
            {"endpoint": endpoint},
            {"$set": subscription},
            upsert=True
        )
        
        if result.upserted_id:
            subscription["_id"] = str(result.upserted_id)
        else:
            # Get the existing document
            existing = db.push_subscriptions.find_one({"endpoint": endpoint})
            if existing:
                subscription["_id"] = str(existing["_id"])
            
        return subscription
    
    @staticmethod
    def get_subscriptions_for_user(user_email):
        subscriptions = list(db.push_subscriptions.find(
            {"user_email": user_email, "active": True}
        ))
        
        for subscription in subscriptions:
            subscription["_id"] = str(subscription["_id"])
            
        return subscriptions
    
    @staticmethod
    def get_all_active_subscriptions():
        subscriptions = list(db.push_subscriptions.find({"active": True}))
        
        for subscription in subscriptions:
            subscription["_id"] = str(subscription["_id"])
            
        return subscriptions
    
    @staticmethod
    def get_subscriptions_by_emails(user_emails):
        subscriptions = list(db.push_subscriptions.find({
            "user_email": {"$in": user_emails},
            "active": True
        }))
        
        for subscription in subscriptions:
            subscription["_id"] = str(subscription["_id"])
            
        return subscriptions
    
    @staticmethod
    def deactivate_subscription(endpoint, user_email):
        return db.push_subscriptions.update_one(
            {"endpoint": endpoint, user_email: user_email},
            {"$set": {"active": False, "updated_at": dt.now(timezone.utc)}}
        )
    
    @staticmethod
    def delete_subscription(user_email, endpoint):
        return db.push_subscriptions.delete_one({"user_email": user_email, "endpoint": endpoint})
    
    @staticmethod
    def cleanup_inactive_subscriptions(days=30):
        cutoff_date = dt.now(timezone.utc) - timedelta(days=days)
        return db.push_subscriptions.delete_many({
            "active": False,
            "updated_at": {"$lt": cutoff_date}
        })
    
    @staticmethod
    def get_user_timezone_info(user_email):
        subscription = db.push_subscriptions.find_one(
            {"user_email": user_email, "active": True},
            sort=[("updated_at", -1)]  # Get most recent subscription
        )
        
        if subscription and "timezone_info" in subscription:
            return subscription["timezone_info"]
        
        # Default to UTC if no timezone info found
        return {
            "timezone": "UTC",
            "offset": 0
        }
    
    @staticmethod
    def get_timezone_info_by_endpoint(user_email, endpoint):
        subscription = db.push_subscriptions.find_one({
            "user_email": user_email,
            "endpoint": endpoint,
            "active": True
        })
        
        if subscription and "timezone_info" in subscription:
            timezone_info = subscription["timezone_info"]
            # Validate timezone info
            if isinstance(timezone_info, dict) and "timezone" in timezone_info:
                return timezone_info
        
        # Default to IST if no valid timezone info found
        return {
            "timezone": "Asia/Kolkata",
            "offset": -330  # IST is UTC+5:30, so offset is -330 minutes
        }
