from flask import Blueprint
from app.controllers.auth_controller import AuthController

# auth_bp = Blueprint("auth", __name__)
auth_bp = Blueprint("auth", __name__, url_prefix="/auth")


# @auth_bp.route("/auth/callback")
@auth_bp.route("/callback")
def auth_callback():
    print("--------------------auth callback route---------------------")    
    return AuthController.auth_callback()

@auth_bp.route("/google-login")
def google_login():
    print("------------------google login route------------------------")
    return AuthController.google_login()

@auth_bp.route("/logout", methods=["POST"])
def logout():
    print("logout route")
    return AuthController.logout()

@auth_bp.route("/verify-token", methods=["GET"])
def verify_token():
    print("-----------------verify token route-------------------------")
    return AuthController.verify_token()

