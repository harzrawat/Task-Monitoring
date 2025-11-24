from flask_dance.contrib.google import make_google_blueprint, google
import os

def create_google_blueprint():
    return make_google_blueprint(
        client_id=os.getenv("GOOGLE_CLIENT_ID"),
        client_secret=os.getenv("GOOGLE_CLIENT_SECRET"),
        scope=[
            "https://www.googleapis.com/auth/userinfo.profile",
            "https://www.googleapis.com/auth/userinfo.email",
            "openid"
        ],
        redirect_to="auth.auth_callback"
    )

def get_google_user():
    resp = google.get("/oauth2/v2/userinfo")
    return resp.json() if resp.ok else None