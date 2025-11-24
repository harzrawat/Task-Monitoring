from flask import request, jsonify
from app.services.push_service import PushService
from app.utils.auth_decorators import auth_required
import os

class PushController:
    
    @staticmethod
    def get_vapid_public_key():
        """Get VAPID public key for client-side subscription"""
        try:
            public_key = os.getenv('VAPID_PUBLIC_KEY')
            if not public_key:
                return jsonify({'msg': 'VAPID public key not configured'}), 500
            
            return jsonify({'vapid_public_key': public_key}), 200
            
        except Exception as e:
            return jsonify({'msg': f'Error getting VAPID public key: {str(e)}'}), 500
    
    @staticmethod
    @auth_required
    def subscribe_push(payload):
        """Subscribe user to push notifications"""
        try:
            user_email = payload['user']['email']
            data = request.get_json()
            
            if not data or 'subscription' not in data:
                return jsonify({'msg': 'Subscription data is required'}), 400
            
            subscription_data = data['subscription']
            timezone_info = data.get('timezone_info')  # Optional timezone info
            
            # Validate subscription data
            required_fields = ['endpoint', 'keys']
            if not all(field in subscription_data for field in required_fields):
                return jsonify({'msg': 'Invalid subscription data'}), 400
            
            if not all(key in subscription_data['keys'] for key in ['p256dh', 'auth']):
                return jsonify({'msg': 'Invalid subscription keys'}), 400
            
            # Create/update subscription
            subscription = PushService.subscribe_user(user_email, subscription_data, timezone_info)
            
            return jsonify({
                'msg': 'Push subscription created successfully',
                'subscription_id': subscription['_id']
            }), 200
            
        except Exception as e:
            return jsonify({'msg': f'Error creating push subscription: {str(e)}'}), 500
    
    @staticmethod
    @auth_required
    def unsubscribe_push(payload):
        """Unsubscribe a specific device from push notifications."""
        try:
            data = request.get_json()
            if not data or 'endpoint' not in data:
                return jsonify({'msg': 'Subscription endpoint is required'}), 400
            
            endpoint = data['endpoint']
            
            success = PushService.unsubscribe_user(endpoint, data["user_email"])
            
            if success:
                return jsonify({'msg': 'Push subscription removed successfully'}), 200
            else:
                return jsonify({'msg': 'No active push subscription found for the given endpoint'}), 404
            
        except Exception as e:
            return jsonify({'msg': f'Error removing push subscription: {str(e)}'}), 500
    
    @staticmethod
    @auth_required
    def get_subscription_status(payload):
        """Get user's push subscription status"""
        try:
            user_email = payload['user']['email']
            
            has_subscription = PushService.get_user_subscription_status(user_email)
            
            return jsonify({
                'subscribed': has_subscription,
                'user_email': user_email
            }), 200
            
        except Exception as e:
            return jsonify({'msg': f'Error getting subscription status: {str(e)}'}), 500
