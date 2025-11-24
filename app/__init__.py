import os
from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
from apscheduler.schedulers.background import BackgroundScheduler
from .extensions import socketio
from . import socket_handlers
from datetime import datetime, timezone
from .config import Config
from .services.scheduler_service import SchedulerService
from zoneinfo import ZoneInfo


# for server
from werkzeug.middleware.proxy_fix import ProxyFix


load_dotenv()
LOCK_FILE = "/tmp/aps_job_running.lock"


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # This line to handle reverse proxy in server only, we don't need this while running locally
    # app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1, x_prefix=1)
    

    try:
        Config.validate_required_config()
    except ValueError as e:
        app.logger.error(f"Configuration error: {e}")
        raise e

    # Initialize SocketIO with CORS
    socketio.init_app(app, cors_allowed_origins="*", async_mode='threading')
    # socketio.init_app(app, cors_allowed_origins="*")       # when using eventlet as async_mode
    # OR
    # socketio.init_app(app, cors_allowed_origins="*", async_mode="eventlet") 

    CORS(app)

    from .routes.auth_routes import auth_bp
    from .routes.user_routes import user_bp
    from .routes.admin_routes import admin_bp
    from .routes.superadmin_routes import superadmin_bp
    from .routes.notification_routes import notification_bp
    from .routes.push_routes import push_bp
    from .routes.department_routes import department_bp

    from app.utils.google_auth import create_google_blueprint
    
    google_bp = create_google_blueprint()
    app.register_blueprint(google_bp, url_prefix="/login")
    app.register_blueprint(auth_bp)
    app.register_blueprint(user_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(superadmin_bp)
    app.register_blueprint(notification_bp)
    app.register_blueprint(push_bp)
    app.register_blueprint(department_bp)


    # Health check endpoint
    @app.route('/api/health')
    def health_check():
        return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}, 200

    # Initialize and start the scheduler
    
    scheduler = BackgroundScheduler(daemon=True)
    def create_lock():
        with open(LOCK_FILE, 'w') as f:
            ist_time = datetime.now(ZoneInfo("Asia/Kolkata"))
            formatted_time = ist_time.strftime("%d-%b-%Y %I:%M:%S %p IST")
            f.write(f"Scheduler started at {formatted_time}\n")

    def remove_lock():
        if os.path.exists(LOCK_FILE):
            os.remove(LOCK_FILE)

    @scheduler.scheduled_job('interval', minutes=1)
    def check_active_tasks_job():
        print("***Scheduler****: Checking for active tasks...")
        create_lock()
        try:
            with app.app_context():
                SchedulerService.check_and_notify_active_tasks()
        finally:
            remove_lock()

    @scheduler.scheduled_job('cron', hour=0, minute=1, timezone='gmt')
    def reset_notification_flags_job():
        create_lock()
        try:
            with app.app_context():
                SchedulerService.reset_daily_notification_flags()
        finally:
            remove_lock()


    # Starting the scheduler if not in debug mode or if it's the main Flask process
    if not app.debug or os.environ.get('WERKZEUG_RUN_MAIN') == 'true':
        scheduler.start()

    return app
