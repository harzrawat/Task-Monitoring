# Task Status Change Notifications

## Overview
When a task status is updated, the system sends notifications to multiple groups of users to ensure proper communication and oversight.

## Notification Recipients

### 1. "task.assigned_to" Users
- **Notification Type**: `"task_status_change"`
- **Message**: `"Task '{task_title}' status changed from '{old_status}' to '{new_status}' by {changed_by_name}"`

### 2. Department Admins
- **Notification Type**: `"admin_task_update"`
- **Message**: Same as above but with title "Task Status Updated (Admin)"

### 3. Super Admins
- **Notification Type**: `"admin_task_update"`
- **Message**: Same as department admins
- **Note**: Super admins receive notifications for ALL tasks, regardless of department

**Exclusion**: The user who made the status change is excluded from receiving this notification

### 4. Special Case: "Failed" Status
When a task status is changed to "failed", additional **email** notifications are sent.

## Implementation Details

### Code Location
The main logic is implemented in `app/services/task_service.py` in the `update_task_status` method.

### Notification Logic
```python
# Always include super admins
super_admins = DepartmentMemberModel.get_super_admins()
admin_emails = [admin['email'] for admin in super_admins]

# Add department admins if task has a department
if task_department:
    department_admins = DepartmentMemberModel.get_admins_by_department(task_department)
    department_admin_emails = [admin['email'] for admin in department_admins]
    # Add department admins without duplicates
    for email in department_admin_emails:
        if email not in admin_emails:
            admin_emails.append(email)
```

### Real-time Updates
The system also emits WebSocket updates to:
- Individual user rooms for each assigned user
- Department room
- Admin tasks room for all task updates

## Notification Flow

```mermaid
graph TD
    A[Task Status Updated] --> B[Get Task Details]
    B --> C[Notify Task Assigned Users]
    C --> D[Exclude User Who Made Change]
    D --> E[Get Super Admins]
    E --> F[Get Department Admins if Applicable]
    F --> G[Combine Admin Lists]
    G --> H[Send Admin Notifications]
    H --> I{Status = Failed?}
    I -->|Yes| J[Send Email Notifications]
    I -->|No| K[Emit Real-time Updates]
    J --> K
    K --> L[Complete]
```