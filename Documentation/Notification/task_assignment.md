# Task Assignment Notifications

## Overview
Task assignment notifications are sent when tasks are assigned to users, either during initial task creation or when tasks are temporarily reassigned. These notifications ensure users are immediately aware of their new responsibilities.

## Notification Types

### 1. Regular Task Assignment Notifications
**Type**: `"task_assignment"`
**Trigger**: When a new task is created and assigned to users

### 2. Temporary Task Assignment Notifications
**Type**: `"temporary_assignment"`
**Trigger**: When tasks are temporarily assigned to users (e.g., during unavailability periods)

### 3. Admin Bulk Assignment Notifications
**Type**: `"admin_temporary_assignment"`
**Trigger**: When admins are notified about temporary task assignments

## Notification Flow

```mermaid
graph TD
    A[Task Assignment Event] --> B{Assignment Type?}
    B -->|Regular| C[Send task_assignment Notification]
    B -->|Temporary| D[Send temporary_assignment Notification]
    C --> E[Notify Assigned Users]
    D --> F[Notify Assigned User]
    F --> G[Send admin_temporary_assignment Notification]
    G --> H[Notify Admins]
    E --> I[Complete]
    H --> I
```

## 1. Regular Task Assignment Notifications

### When Sent
- New task is created via admin interface
- Task is assigned to one or more users during creation

### Recipients
- **All users assigned to the task** (`task_data["assigned_to"]`)
- **Exclusion**: Task creator is excluded from notifications

### Notification Content
```javascript
{
  "notification_type": "task_assignment",
  "title": "New Task Assigned",
  "message": "You have been assigned to task '{task_title}' by {created_by_name}",
  "data": {
    "task_id": "20231201120000",
    "task_title": "Task1",
    "assigned_by": "admin@example.com",
    "assigned_by_name": "Admin1"
  }
}
```

### Implementation
```python
# In TaskService.create_task()
NotificationService.send_notifications(
    user_emails=task_data["assigned_to"],
    notification_type="task_assignment",
    title="New Task Assigned",
    message_template="You have been assigned to task '{task_title}' by {created_by_name}",
    data={
        "task_id": result["task_id"],
        "task_title": task_data["title"],
        "assigned_by": created_by_email,
        "assigned_by_name": created_by_name
    },
    message_params={
        "task_title": task_data["title"],
        "created_by_name": created_by_name
    }
)
```

## 2. Temporary Task Assignment Notifications

### When Sent
- Task is temporarily assigned to a user (e.g., during unavailability periods)
- Admin assigns tasks to cover for unavailable users

### Recipients
- **User receiving the temporary assignment**
- **Exclusion**: Assigner is excluded if it's a self-assignment

### Notification Content
```javascript
{
  "notification_type": "temporary_assignment",
  "title": "Temporary Task Assignment",
  "message": "Task '{task_title}' has been temporarily assigned to you for {date_str} by {assigned_by_name}",
  "data": {
    "task_id": "20231201120000",
    "task_title": "Daily Report Generation",
    "assigned_by": "admin@example.com",
    "assigned_by_name": "Task2",
    "date": "2023-12-01 to 2023-12-05",
    "temporary": true
  }
}
```

### Implementation
```python
# In TemporaryTaskService.assign_task_temporarily()
NotificationService.send_notifications(
    user_emails=[assignment_data['assigned_to']],
    notification_type="temporary_assignment",
    title="Temporary Task Assignment",
    message_template="Task '{task_title}' has been temporarily assigned to you for {date_str} by {assigned_by_name}",
    data=user_data,
    exclude_users=[assigner_email],  # not notifying if self-assignment
    message_params={
        "task_title": task.get('title', 'Unknown Task'),
        "assigned_by_name": assigned_by_name,
        "date_str": date_str
    }
)
```

## 3. Admin Temporary Assignment Notifications

### When Sent
- Temporary task assignment is made
- Admins are notified about the temporary assignment

### Recipients
- **All super admins** (always included)
- **Department admins** (if task has a department)

### Notification Content
```javascript
{
  "notification_type": "admin_temporary_assignment",
  "title": "Temporary Task Assignment (Admin)",
  "message": "Task '{task_title}' temporarily assigned to {assigned_to_name}({assigned_to}) by {assigned_by_name} for {date_str}",
  "data": {
    "task_id": "20231201120000",
    "task_title": "Daily Report Generation",
    "assigned_to": "temp_user@example.com",
    "assigned_to_name": "user name",
    "assigned_by": "admin@example.com",
    "assigned_by_name": "admin name",
    "date": "2023-12-01 to 2023-12-05",
    "temporary": true
  }
}
```

### Implementation
```python
# In TemporaryTaskService.assign_task_temporarily()
admin_emails = [admin['email'] for admin in UserModel.get_all_users_with_role_admin()]

NotificationService.send_notifications(
    user_emails=admin_emails,
    notification_type="admin_temporary_assignment",
    title="Temporary Task Assignment (Admin)",
    message_template="Task '{task_title}' temporarily assigned to {assigned_to_name}({assigned_to}) by {assigned_by_name} for {date_str}",
    data=admin_data,
    exclude_users=task.get('assigned_to', []),
    message_params={
        "task_title": task.get('title', 'Unknown Task'),
        "assigned_to_name": assigned_to_name,
        "assigned_to": assignment_data['assigned_to'],
        "assigned_by_name": assigned_by_name,
        "date_str": date_str
    }
)
```

## Implementation Details

### Code Locations
- **Task Service**: `app/services/task_service.py` (lines 46-66)
- **Temporary Task Service**: `app/services/temporary_task_service.py` (lines 97-140)
- **Notification Service**: `app/services/notification_service.py`

### Key Methods
1. `TaskService.create_task()` - Handles regular task assignments
2. `TemporaryTaskService.assign_task_temporarily()` - Handles temporary assignments
3. `NotificationService.send_notifications()` - Unified notification sending



## Frontend Integration

### Task Creation
- **Component**: `frontend/src/components/forms/TaskCreationForm.jsx`
- **Real-time feedback**: Immediate notification when task is created

### Temporary Assignment
- **Component**: `frontend/src/components/modals/AssignTaskModal.jsx`
- **Admin interface**: Shows temporary assignments in admin dashboard

### User Dashboard
- **Component**: `frontend/src/components/tasks/TaskTable.jsx`

