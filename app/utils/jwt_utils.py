import jwt
from datetime import datetime, timezone, timedelta
from flask import current_app

def create_token(user_data):
    payload = {
        "user": user_data,
        "exp": datetime.now(timezone.utc) + timedelta(days=1)
    }
    return jwt.encode(payload, current_app.config["SECRET_KEY"], algorithm="HS256")

def decode_token(token):
    try:
        return jwt.decode(token, current_app.config["SECRET_KEY"], algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

def decode_and_verify_user_status(token):
    """Decode token and verify user is still active"""
    try:
        payload = jwt.decode(token, current_app.config["SECRET_KEY"], algorithms=["HS256"])

        # Check if user flag is active
        user_flag = payload.get("user", {}).get("flag")
        if user_flag != "active":
            return None  # User is not active

        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None
    
def create_approval_token(user_email, admin_email, action):
    """Create secure token for email-based user approval"""
    payload = {
        'user_email': user_email,
        'admin_email': admin_email,
        'action': action,  # 'approve' or 'reject'
        'exp': datetime.now(timezone.utc) + timedelta(days=15)  # 2-day expiry
    }
    return jwt.encode(payload, current_app.config['SECRET_KEY'], algorithm='HS256')

def decode_approval_token(token):
    """Decode and validate approval token"""
    try:
        payload = jwt.decode(token, current_app.config['SECRET_KEY'], algorithms=['HS256'])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None
