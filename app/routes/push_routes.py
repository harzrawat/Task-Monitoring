from flask import Blueprint
from app.controllers.push_controller import PushController

push_bp = Blueprint('push', __name__)

# VAPID public key endpoint (no auth required)
push_bp.route('/push/vapid-public-key', methods=['GET'])(PushController.get_vapid_public_key)

# Push subscription endpoints (auth required)
push_bp.route('/push/subscribe', methods=['POST'])(PushController.subscribe_push)
push_bp.route('/push/unsubscribe', methods=['POST'])(PushController.unsubscribe_push)
push_bp.route('/push/status', methods=['GET'])(PushController.get_subscription_status)
