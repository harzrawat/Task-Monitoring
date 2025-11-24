# Notification System Documentation

## Overview
The Task Exchange Management System includes a comprehensive notification system that ensures users and administrators are kept informed of important events, status changes, and system activities. The notification system supports multiple channels including real-time WebSocket notifications, push notifications, and email notifications.

## Notification Types

### 📊 Task-Related Notifications

#### [Task Status Change Notifications](./status_change.md)
- **Purpose**: Notify users and admins when task status is updated
- **Recipients**: Task assignees, department admins, super admins
- **Special Cases**: Failed status triggers additional email notifications
- **Key Feature**: Super admins receive notifications for ALL tasks (system-wide oversight)

#### [Task Assignment Notifications](./task_assignment.md)
- **Purpose**: Notify users when tasks are assigned to them
- **Types**: Regular assignments, temporary assignments, admin notifications
- **Recipients**: Assigned users, admins (for temporary assignments)
- **Real-time**: Immediate WebSocket notifications

#### [Task Start Reminder Notifications](./task_start_reminder.md)
- **Purpose**: Automated reminders when tasks become active
- **Trigger**: Scheduler-based (every minute)
- **Features**: Timezone-aware messages, overnight task support
- **Prevention**: Daily reset prevents duplicate notifications

### 👥 User Management Notifications

#### [User Unavailability Notifications](./user_unavailability.md)
- **Purpose**: Handle complete unavailability request workflow
- **Types**: Request notifications, accept/decline notifications, bulk assignment notifications
- **Recipients**: Requesting user, super admins, department admins
- **Workflow**: Request → Admin Review → Accept/Decline → Task Reassignment

## Notification Channels

### 1. **Real-time WebSocket Notifications**
- **Purpose**: Immediate delivery to connected users
- **Features**: Live updates, instant feedback
- **Implementation**: Socket.IO with authentication

### 2. **Push Notifications**
- **Purpose**: Browser-based notifications for offline users
- **Features**: Timezone-aware messages, rich content
- **Implementation**: Web Push API with VAPID keys

### 3. **Email Notifications**
- **Purpose**: Fallback for critical notifications
- **Usage**: Failed tasks, important admin notifications
- **Implementation**: SMTP with templated messages

### 4. **In-App Notifications**
- **Purpose**: Persistent notification history
- **Features**: Read/unread status, notification management
- **Storage**: MongoDB with automatic cleanup

## System Architecture

### Notification Flow
```mermaid
graph TD
    A[Event Occurs] --> B[Notification Service]
    B --> C{Notification Type}
    C -->|Real-time| D[WebSocket]
    C -->|Push| E[Push Service]
    C -->|Email| F[Email Service]
    C -->|In-App| G[Database]
    D --> H[Connected Users]
    E --> I[Browser Notifications]
    F --> J[Email Clients]
    G --> K[Notification Center]
```

### Key Components

#### 1. **NotificationService** (`app/services/notification_service.py`)
- **Purpose**: Centralized notification management
- **Features**: Unified sending, recipient management, exclusion handling
- **Methods**: `send_notifications()`, `notify_bulk_task_assignment()`

#### 2. **PushService** (`app/services/push_service.py`)
- **Purpose**: Browser push notification delivery
- **Features**: Timezone conversion, subscription management
- **Methods**: `send_push_notification()`, `get_vapid_keys()`

#### 3. **SchedulerService** (`app/services/scheduler_service.py`)
- **Purpose**: Automated notification scheduling
- **Features**: Task reminder notifications, daily flag resets
- **Methods**: `check_and_notify_active_tasks()`, `reset_daily_notification_flags()`

## Database Schema

### Notifications Collection
```javascript
{
  "_id": ObjectId,
  "user_email": "user@example.com",
  "type": "task_status_change",
  "title": "Task Status Updated",
  "message": "Task 'Daily Report' status changed to 'success'",
  "data": {
    "task_id": "20231201120000",
    "task_title": "Daily Report",
    "old_status": "pending",
    "new_status": "success"
  },
  "read": false,
  "created_at": "2023-12-01T12:00:00Z",
  "expires_at": "2023-12-16T12:00:00Z"
}
```

### Push Subscriptions Collection
```javascript
{
  "user_email": "user@example.com",
  "endpoint": "https://fcm.googleapis.com/fcm/send/...",
  "keys": {
    "p256dh": "...",
    "auth": "..."
  },
  "timezone_info": {
    "timezone": "Asia/Kolkata",
    "offset": 330
  }
}
```

## Configuration

### Environment Variables
```bash
# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Push Notifications
VAPID_PUBLIC_KEY=your-vapid-public-key
VAPID_PRIVATE_KEY=your-vapid-private-key

```

### Scheduler Configuration
```python
# In app/__init__.py
@scheduler.scheduled_job('interval', minutes=1)
def check_active_tasks_job():
    SchedulerService.check_and_notify_active_tasks()

@scheduler.scheduled_job('cron', hour=0, minute=1, timezone='gmt')
def reset_notification_flags_job():
    SchedulerService.reset_daily_notification_flags()
```

## Frontend Integration

### React Context
- **NotificationContext**: Manages real-time notifications and WebSocket connections
- **TaskContext**: Handles task-specific notifications and updates
- **AuthContext**: Provides user information for notification targeting

### Components
- **NotificationsList**: Displays notification history
- **PushNotificationSettings**: Manages push notification preferences
- **TaskTable**: Shows real-time task updates


### These might be the areas to check if you are facing issues with notifications:
- Check WebSocket connection status
- Verify VAPID keys for push notifications
- Monitor SMTP configuration for email notifications
- Review scheduler logs for automated notifications


