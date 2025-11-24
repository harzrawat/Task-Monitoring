import os
from dotenv import load_dotenv

load_dotenv()  

class Config:
    SECRET_KEY = os.getenv("FLASK_SECRET_KEY")
    MONGO_URI = os.getenv("MONGO_URI")
    GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
    GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")
    APPROVED_DOMAIN = os.getenv("APPROVED_DOMAIN")

    SMTP_SERVER=os.getenv("SMTP_SERVER")
    SMTP_PORT=os.getenv("SMTP_PORT")
    SENDER_EMAIL=os.getenv("SENDER_EMAIL")
    SENDER_PASSWORD=os.getenv("SENDER_PASSWORD")

    # URL Configuration - No fallbacks, must be set in environment
    FRONTEND_URL = os.getenv("FRONTEND_URL")
    BACKEND_URL = os.getenv("BACKEND_URL")

    # VAPID Keys for Web Push Notifications
    VAPID_PRIVATE_KEY = os.getenv("VAPID_PRIVATE_KEY")
    VAPID_PUBLIC_KEY = os.getenv("VAPID_PUBLIC_KEY")
    VAPID_SUBJECT = os.getenv("VAPID_SUBJECT")

    @classmethod
    def validate_required_config(cls):
        """Validate that all required environment variables are set"""
        required_vars = [
            ('FLASK_SECRET_KEY', cls.SECRET_KEY),
            ('MONGO_URI', cls.MONGO_URI),
            ('GOOGLE_CLIENT_ID', cls.GOOGLE_CLIENT_ID),
            ('GOOGLE_CLIENT_SECRET', cls.GOOGLE_CLIENT_SECRET),
            ('FRONTEND_URL', cls.FRONTEND_URL),
            ('BACKEND_URL', cls.BACKEND_URL),
            ('VAPID_PRIVATE_KEY', cls.VAPID_PRIVATE_KEY),
            ('VAPID_PUBLIC_KEY', cls.VAPID_PUBLIC_KEY),
        ]

        missing_vars = [var_name for var_name, var_value in required_vars if not var_value]

        if missing_vars:
            raise ValueError(f"Missing required environment variables: {', '.join(missing_vars)}")

        return True
