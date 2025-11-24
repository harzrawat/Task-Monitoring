import logging
from flask import request
from flask_socketio import emit, join_room, leave_room, disconnect
from app.extensions import socketio
from app.services.auth_service import AuthService
from app.services.notification_service import NotificationService

logger = logging.getLogger(__name__)

# Maps session ID (sid) to user_email
connected_users = {}

def is_user_connected(user_email):
    return user_email in connected_users.values()

def get_connected_users():
    return list(connected_users.values())

@socketio.on('connect')
def handle_connect(auth):
    try:
        token = auth.get('token') if auth else None
        
        if not token:
            disconnect()
            return False
        
        payload = AuthService.verify_token(token)
        if not payload:
            disconnect()
            return False
        
        user_email = payload['user']['email']
        sid = request.sid

        join_room(user_email)

        connected_users[sid] = user_email

        unread_count = NotificationService.get_unread_count(user_email)
        emit('unread_count_updated', {'count': unread_count})

        
    except Exception as e:
        disconnect()
        return False

@socketio.on('disconnect')
def handle_disconnect():
    sid = request.sid
    if sid in connected_users:
        user_email = connected_users.pop(sid)
        leave_room(user_email)

@socketio.on('join_notifications')
def handle_join_notifications(data):
    try:
        token = data.get('token')
        if not token:
            emit('error', {'message': 'Token required'})
            return
        
        payload = AuthService.verify_token(token)
        if not payload:
            emit('error', {'message': 'Invalid token'})
            return
        
        user_email = payload['user']['email']
        sid = request.sid
        join_room(user_email)

        connected_users[sid] = user_email

        unread_count = NotificationService.get_unread_count(user_email)
        emit('unread_count_updated', {'count': unread_count})

        
    except Exception as e:
        emit('error', {'message': 'Failed to join notifications'})

@socketio.on('leave_notifications')
def handle_leave_notifications(data=None):
    try:
        sid = request.sid
        if sid in connected_users:
            user_email = connected_users.pop(sid)
            leave_room(user_email)
    except Exception as e:
        logger.error(f"Error leaving notifications room: {str(e)}")

@socketio.on('get_notifications')
def handle_get_notifications(data):
    try:
        token = data.get('token')
        if not token:
            emit('error', {'message': 'Token required'})
            return
        
        payload = AuthService.verify_token(token)
        if not payload:
            emit('error', {'message': 'Invalid token'})
            return
        
        user_email = payload['user']['email']
        limit = data.get('limit', 50)
        skip = data.get('skip', 0)
        
        notifications = NotificationService.get_user_notifications(user_email, limit, skip)
        unread_count = NotificationService.get_unread_count(user_email)
        
        emit('notifications_data', {
            'notifications': notifications,
            'unread_count': unread_count
        })
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        emit('error', {'message': 'Failed to get notifications'})

@socketio.on('delete_notification')
def handle_delete_notification(data):
    try:
        token = data.get('token')
        notification_id = data.get('notification_id')

        if not token or not notification_id:
            emit('error', {'message': 'Token and notification_id required'})
            return

        payload = AuthService.verify_token(token)
        if not payload:
            emit('error', {'message': 'Invalid token'})
            return

        user_email = payload['user']['email']

        success = NotificationService.delete_notification(notification_id, user_email)
        if success:
            emit('notification_deleted', {'notification_id': notification_id})
        else:
            emit('error', {'message': 'Failed to delete notification'})

    except Exception as e:
        emit('error', {'message': 'Failed to delete notification'})

@socketio.on('delete_all_notifications')
def handle_delete_all_notifications(data):
    try:
        token = data.get('token')
        if not token:
            emit('error', {'message': 'Token required'})
            return

        payload = AuthService.verify_token(token)
        if not payload:
            emit('error', {'message': 'Invalid token'})
            return

        user_email = payload['user']['email']

        count = NotificationService.delete_all_notifications(user_email)
        emit('all_notifications_cleared', {'count': count})

    except Exception as e:
        emit('error', {'message': 'Failed to delete all notifications'})

@socketio.on('mark_notification_read')
def handle_mark_notification_read(data):
    try:
        token = data.get('token')
        notification_id = data.get('notification_id')

        if not token or not notification_id:
            emit('error', {'message': 'Token and notification_id required'})
            return

        payload = AuthService.verify_token(token)
        if not payload:
            emit('error', {'message': 'Invalid token'})
            return

        user_email = payload['user']['email']

        success = NotificationService.mark_notification_read(notification_id, user_email)
        if success:
            emit('notification_marked_read', {'notification_id': notification_id})
        else:
            emit('error', {'message': 'Failed to mark notification as read'})

    except Exception as e:
        emit('error', {'message': 'Failed to mark notification as read'})

@socketio.on('mark_all_notifications_read')
def handle_mark_all_notifications_read(data):
    try:
        token = data.get('token')
        if not token:
            emit('error', {'message': 'Token required'})
            return

        payload = AuthService.verify_token(token)
        if not payload:
            emit('error', {'message': 'Invalid token'})
            return

        user_email = payload['user']['email']

        count = NotificationService.mark_all_notifications_read(user_email)
        emit('all_notifications_marked_read', {'count': count})

    except Exception as e:
        emit('error', {'message': 'Failed to mark all notifications as read'})

# Task-related socket events
@socketio.on('join_task_updates')
def handle_join_task_updates(data):
    """Join room for task updates - users join their department room"""
    try:
        token = data.get('token')
        if not token:
            emit('error', {'message': 'Token required'})
            return
        
        payload = AuthService.verify_token(token)
        if not payload:
            emit('error', {'message': 'Invalid token'})
            return
        
        user_email = payload['user']['email']
        user_role = payload['user'].get('role', 'user')
        user_department = payload['user'].get('department')
        
        # Join user-specific room for their own tasks
        join_room(f"user_{user_email}")
        
        # Join department room for department-wide task updates
        if user_department:
            join_room(f"department_{user_department}")
        
        # Admins and SuperAdmins join admin room for all task updates
        if user_role in ['admin', 'superadmin']:
            join_room("admin_tasks")
            logger.info(f"User {user_email} (role: {user_role}) joined admin_tasks room")
        
        emit('joined_task_updates', {'message': 'Successfully joined task update rooms'})
        
    except Exception as e:
        emit('error', {'message': 'Failed to join task updates'})

@socketio.on('leave_task_updates')
def handle_leave_task_updates(data=None):
    """Leave task update rooms"""
    try:
        sid = request.sid
        if sid in connected_users:
            user_email = connected_users[sid]
            #  need to store user info to properly leave rooms
            # For now, socket disconnection will handle room cleanup
            pass
    except Exception as e:
        logger.error(f"Error leaving task update rooms: {str(e)}")
