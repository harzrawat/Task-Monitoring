# User Unavailability Notifications

## Overview
User unavailability notifications handle the complete workflow when users request to mark themselves as unavailable and when admins respond to these requests. This includes request notifications, acceptance notifications, and decline notifications.

## Notification Types

### 1. Unavailability Request Notifications
**Type**: `"unavailable"`
**Trigger**: When a user requests to mark themselves as unavailable

### 2. Unavailability Request Declined Notifications
**Type**: `"unavailable_request_declined"`
**Trigger**: When an admin declines a user's unavailability request

### 3. Bulk Task Assignment Notifications
**Type**: `"bulk_assignment"` and `"admin_bulk_assignment"`
**Trigger**: When tasks are automatically reassigned due to user unavailability

## Workflow Overview

```mermaid
graph TD
    A[User Requests Unavailability] --> B[System Checks User Tasks]
    B --> C{User Has Tasks?}
    C -->|No| D[Send Request to Admins]
    C -->|Yes| E[Auto-Assign Tasks to Selected User]
    D --> F[Admin Reviews Request]
    F --> G{Admin Decision}
    G -->|Accept| H[Assign Tasks to Another User]
    G -->|Decline| I[Send Decline Notification to User]
    H --> J[Send Bulk Assignment Notifications]
    I --> K[Remove Unavailability Request]
    J --> L[Complete]
    K --> L
    E --> L
```

## 1. Unavailability Request Notifications

### When Sent
- User submits unavailability request via frontend
- User has no existing tasks (simple request scenario)

### Recipients
- **All super admins** (always included)
- **Department admins** (for user's departments)
- **Exclusion**: No exclusions

### Notification Content
```javascript
{
  "notification_type": "unavailable",
  "title": "Unavailability Request",
  "message": "{user_email} has requested to mark themselves as unavailable from {start_date} to {end_date}.",
  "data": null
}
```

### Implementation
```python
# In UserService.mark_user_unavailable()
user = UserModel.get_user_by_email(user_email)
user_departments = user.get("departments", [])
admin_emails = set()

# Always include super admins
super_admins = DepartmentMemberModel.get_super_admins()
for admin in super_admins:
    admin_emails.add(admin['email'])

# Add department admins for user's departments
for department in user_departments:
    admins = DepartmentMemberModel.get_admins_by_department(department)
    for admin in admins:
        admin_emails.add(admin['email'])

admin_emails = list(admin_emails)

if admin_emails:
    notification_data = {
        "notification_type": "unavailable",
        "title": "Unavailability Request",
        "message": f"{user_email} has requested to mark themselves as unavailable from {data['start_date']} to {data['end_date']}.",
        "data": None
    }
    for admin_email in admin_emails:
        PushService.send_push_notification(admin_email, notification_data)
```

## 2. Unavailability Request Declined Notifications

### When Sent
- Admin declines user's unavailability request
- Admin clicks "Decline" button in admin interface

### Recipients
- **User who made the request** (only recipient)

### Notification Content
```javascript
{
  "notification_type": "unavailable_request_declined",
  "title": "Unavailability Request Declined",
  "message": "Your request to mark yourself as unavailable has been declined by {admin_name} ({admin_email}).",
  "data": {
    "start_date": "2023-12-01T00:00:00Z",
    "end_date": "2023-12-05T00:00:00Z",
    "reason": "Vacation",
    "declined_by": "admin@example.com",
    "declined_by_name": "Admin name"
  }
}
```

### Implementation
```python
# In UserService.decline_unavailable_user_request()
NotificationService.send_notifications(
    user_emails=[user_email],
    notification_type="unavailable_request_declined",
    title="Unavailability Request Declined",
    message_template="Your request to mark yourself as unavailable has been declined by {admin_name} ({admin_email}).",
    data={
        "start_date": unavailable_user.get("start_date").isoformat(),
        "end_date": unavailable_user.get("end_date").isoformat(),
        "reason": unavailable_user.get("reason"),
        "declined_by": admin_email,
        "declined_by_name": admin_name
    },
    message_params={
        "admin_name": admin_name,
        "admin_email": admin_email
    }
)
```

## 3. Bulk Task Assignment Notifications

### When Sent
- Admin accepts unavailability request and assigns tasks to another user
- System automatically assigns tasks when user has existing tasks

### Recipients
- **Assigned user** (receives bulk assignment notification)
- **All super admins** (receive admin notification)
- **Department admins** (receive admin notification)

### Notification Content

#### For Assigned User
```javascript
{
  "notification_type": "bulk_assignment",
  "title": "Bulk Task Assignment",
  "message": "{task_count} tasks assigned to you by {assigned_by_name}({assigned_by}) for {date_range}",
  "data": {
    "assigned_tasks": [...],
    "assigned_to": "user@example.com",
    "assigned_by": "admin@example.com",
    "assigned_by_name": "Admin name",
    "reason": "User unavailable: Vacation",
    "date_range": "2023-12-01 to 2023-12-05"
  }
}
```

#### For Admins
```javascript
{
  "notification_type": "admin_bulk_assignment",
  "title": "Bulk Task Assignment (Admin)",
  "message": "{task_count} tasks assigned to {assigned_to_name}({assigned_to}) by {assigned_by_name}({assigned_by}) for {date_range}",
  "data": {
    "assigned_tasks": [...],
    "assigned_to": "user@example.com",
    "assigned_to_name": "User name",
    "assigned_by": "admin@example.com",
    "assigned_by_name": "Admin name",
    "reason": "User unavailable: Vacation",
    "date_range": "2023-12-01 to 2023-12-05"
  }
}
```

## Database Schema

### Unavailable Users Collection
```javascript
{
  "user_email": "user@example.com",
  "start_date": "2023-12-01T00:00:00Z",
  "end_date": "2023-12-05T00:00:00Z",
  "reason": "Vacation",
  "created_at": "2023-12-01T10:00:00Z"
}
```

### Temporary Tasks Collection
```javascript
{
  "task_id": "20231201120000",
  "task_title": "Daily Report",
  "assigned_by": "admin@example.com",
  "assigned_to": "temp_user@example.com",
  "assignment_start_date": "2023-12-01T00:00:00Z",
  "assignment_end_date": "2023-12-05T00:00:00Z",
  "reason": "User unavailable: Vacation",
  "department": "IT"
}
```

## Implementation Details

### Code Locations
- **User Service**: `app/services/user_service.py`
- **Temporary Task Service**: `app/services/temporary_task_service.py`
- **Notification Service**: `app/services/notification_service.py`
- **Admin Controller**: `app/controllers/admin_controller.py`

### Key Methods
1. `UserService.mark_user_unavailable()` - Handles initial request
2. `UserService.decline_unavailable_user_request()` - Handles decline
3. `UserService.assign_tasks_for_unavailable_user()` - Handles acceptance
4. `TemporaryTaskService.assign_task_temporarily()` - Creates temporary assignments
5. `NotificationService.notify_bulk_task_assignment()` - Sends bulk notifications

## Frontend Integration

### Admin Interface
- **Component**: `frontend/src/components/users/UnavailableUsersTable.jsx`
- **Actions**: View requests, assign tasks, decline requests
- **Real-time updates**: WebSocket notifications for status changes

### User Interface
- **Component**: User dashboard shows unavailability status
- **Notifications**: Real-time notifications for request status

