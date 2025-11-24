# Task Start Reminder Notifications

## Overview
Task start reminder notifications are automated notifications sent to users when their assigned tasks become active within their scheduled time windows. These notifications serve as reminders to update task status and ensure timely task completion.

## How It Works

### Trigger Conditions
Notifications are sent when:
1. **Task is active for the current day** (based on task's day schedule)
2. **Current time falls within the task's time window** (success_failure_window)
3. **Notification hasn't been sent yet today** (`task_active_notification_sent: false`)

### Scheduler Process
- **Frequency**: Runs every minute via background scheduler
- **Location**: `app/__init__.py` - `check_active_tasks_job()`
- **Service**: `SchedulerService.check_and_notify_active_tasks()`

## Implementation Details

### Code Location
- **Scheduler**: `app/__init__.py` (lines 85-95)
- **Service**: `app/services/scheduler_service.py` (lines 46-118)
- **Model**: `app/models/task_model.py`

### Notification Logic
```python
# Check if task is active for current day
if not TaskService.is_task_active_for_day(task, current_date):
    continue

# Check if current time is within task window
window = task.get("success_failure_window", {})
start_time = window.get("start")
end_time = window.get("end")

# Determine if task is active in current time window
is_active_in_window = False
if start_time and end_time:
    if start_time <= end_time:
        if start_time <= current_time_str <= end_time:
            is_active_in_window = True
    else:
        # Handles overnight tasks (e.g., 22:00 to 06:00)
        if current_time_str >= start_time or current_time_str <= end_time:
            is_active_in_window = True

# Send notifications if task is active
if is_active_in_window:
    user_emails = task.get("assigned_to", [])
    for user_email in user_emails:
        notification_data = {
            "title": f"{task['title']}",
            "timezone_message_callback": create_timezone_message
        }
        PushService.send_push_notification(user_email, notification_data)
```

### Timezone Handling
The system provides timezone-aware messages:
```python
def create_timezone_message(timezone_info):
    start_time_user_tz = SchedulerService.convert_gmt_time_to_user_timezone(start_time, timezone_info)
    end_time_user_tz = SchedulerService.convert_gmt_time_to_user_timezone(end_time, timezone_info)
    
    return f"Hey!, Did you update the status of the task '{task['title']}' active from {start_time_user_tz} to {end_time_user_tz}"
```

## Notification Flow

```mermaid
graph TD
    A[Scheduler Runs Every Minute] --> B[Get Tasks with task_active_notification_sent: false]
    B --> C[Check Each Task]
    C --> D{Task Active Today?}
    D -->|No| E[Skip Task]
    D -->|Yes| F{Current Time in Window?}
    F -->|No| E
    F -->|Yes| G[Get Assigned Users]
    G --> H[Send Push Notifications]
    H --> I[Mark task_active_notification_sent: true]
    I --> J[Continue to Next Task]
    E --> J
    J --> K[Complete]
```

## Database Schema

### Tasks Collection
```javascript
{
  "task_id": "20231201120000",
  "title": "Daily Report Generation",
  "success_failure_window": {
    "start": "09:00",
    "end": "17:00"
  },
  "days": ["monday", "tuesday", "wednesday", "thursday", "friday"],
  "assigned_to": ["user1@example.com", "user2@example.com"],
  "task_active_notification_sent": false  // Reset daily at midnight
}
```

## Key Features

### 1. **Timezone Support**
- Messages are converted to user's local timezone
- Supports users across different time zones

### 2. **Push Notifications**
- Uses browser push notifications for immediate delivery
- Falls back gracefully if push notifications are not available

### 3. **Duplicate Prevention**
- `task_active_notification_sent` flag prevents multiple notifications per day
- Flag is reset daily at 00:01 GMT

## Configuration

### Scheduler Settings
```python
# In app/__init__.py
@scheduler.scheduled_job('interval', minutes=1)
def check_active_tasks_job():
    SchedulerService.check_and_notify_active_tasks()

@scheduler.scheduled_job('cron', hour=0, minute=1, timezone='gmt')
def reset_notification_flags_job():
    SchedulerService.reset_daily_notification_flags()
```

### Time Window Format
- **Format**: "HH:MM" (24-hour format)
- **Example**: "09:00", "17:30", "22:00"