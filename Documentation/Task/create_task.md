# Create Task Feature

## Overview
The Create Task feature allows administrators and superadmins to create new tasks with scheduling, assignment, and notification capabilities. Tasks can be scheduled for specific days of the week or specific dates with time windows.

## Route Flow Diagram

```mermaid
graph TD
    subgraph "FRONTEND LAYER"
        A[Admin Clicks Create Task] --> B[CreateTaskTab Component]
        B --> C[TaskCreationForm Component]
        C --> D[TaskFormFields Component]
        C --> E[SchedulingConfig Component]
        C --> F[TimeWindowConfig Component]
        C --> G[UserMultiSelect Component]
        G --> H[Form Validation]
        H --> I[handleCreateTask Hook]
    end
    
    subgraph "API LAYER"
        I --> J[Create Task API Call]
        J --> K[POST /admin/tasks/create]
    end
    
    subgraph "BACKEND LAYER"
        K --> L[Admin Route Handler]
        L --> M[TaskController.create_task]
        M --> N[TaskService.create_task]
        N --> O[Input Validation]
        O --> P[TaskModel.create_task]
    end
    
    subgraph "DATABASE LAYER"
        P --> Q[(Tasks Collection)]
        Q --> R[Insert Task Document]
        R --> S[Generate Task ID]
        S --> T[Store Task Data]
        T --> U[(Notifications Collection)]
        U --> V[Insert Notification Records]
        V --> W[Store User Notifications]
    end
    
    subgraph "RESPONSE LAYER"
        W --> X[Success Response]
        X --> Y[Success Message Display]
        Y --> Z[Form Reset]
        Z --> AA[Task List Refresh]
        AA -.-> A
    end
    
    %% Professional styling with subtle gradients
    classDef frontend fill:#f8fafc,stroke:#334155,stroke-width:2px,color:#1e293b
    classDef api fill:#e0f2fe,stroke:#0369a1,stroke-width:2px,color:#0c4a6e
    classDef backend fill:#f0fdf4,stroke:#16a34a,stroke-width:2px,color:#14532d
    classDef database fill:#fef7ff,stroke:#9333ea,stroke-width:2px,color:#581c87
    classDef response fill:#fef3c7,stroke:#d97706,stroke-width:2px,color:#92400e
    
    class A,B,C,D,E,F,G,H,I frontend
    class J,K api
    class L,M,N,O,P backend
    class Q,R,S,T,U,V,W database
    class X,Y,Z,AA response
```

## Code Flow Details

### 1. Frontend Components Sequence

<details>
<summary><strong>CreateTaskTab.jsx</strong> - Main tab component</summary>

```jsx
import React from 'react';
import TaskCreationForm from '../../forms/TaskCreationForm';

const CreateTaskTab = ({ 
  newTask, 
  onInputChange, 
  onSubmit, 
  onReset,
  currentDepartment,
  departmentRoles,
  extractDayFromDate,
  getOneDayBefore
}) => {
  return (
    <TaskCreationForm
      newTask={newTask}
      onInputChange={onInputChange}
      onSubmit={onSubmit}
      onReset={onReset}
      currentDepartment={currentDepartment}
      departmentRoles={departmentRoles}
      extractDayFromDate={extractDayFromDate}
      getOneDayBefore={getOneDayBefore}
    />
  );
};
```
</details>

<details>
<summary><strong>TaskCreationForm.jsx</strong> - Form container with layout</summary>

```jsx
const TaskCreationForm = ({ 
  newTask, 
  onInputChange, 
  onSubmit, 
  onReset,
  currentDepartment,
  departmentRoles,
  extractDayFromDate,
  getOneDayBefore
}) => {
  const { colors } = useTheme();

  return (
    <div>
      <div className="mb-6">
        <h2 className={`text-xl font-bold ${colors.text.primary}`}>Create New Task</h2>
        <p className={`text-sm mt-1 ${colors.text.secondary}`}>
          {currentDepartment 
            ? `Creating task for department: ${currentDepartment}` 
            : 'You must be in a department to create tasks.'}
        </p>
      </div>
      {departmentRoles.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-lg text-red-500">You are not in any department.</p>
          <p className="mt-2 text-sm text-gray-600">You must be a member of a department to create tasks.</p>
        </div>
      ) : (
        <div className="max-w-7xl">
          <form onSubmit={onSubmit} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:mx-10">
              <TaskFormFields 
                newTask={newTask}
                onInputChange={onInputChange}
                currentDepartment={currentDepartment}
              />

              <div className="space-y-6">
                <SchedulingConfig 
                  newTask={newTask}
                  onInputChange={onInputChange}
                  extractDayFromDate={extractDayFromDate}
                />
                <TimeWindowConfig 
                  newTask={newTask}
                  onInputChange={onInputChange}
                />
              </div>
            </div>

            <div className={`flex items-center justify-end space-x-4 pt-6 border-t ${colors.border.primary}`}>
              <button type="button" onClick={onReset}>
                Reset Form
              </button>
              <button type="submit">
                Create Task
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
```
</details>

<details>
<summary><strong>useTaskManagement.js</strong> - Task creation logic and validation</summary>

```jsx
const handleCreateTask = (e) => {
  e.preventDefault();

  // Validate required fields
  if (!newTask.title || !newTask.description || newTask.assigned_to.length === 0) {
    alert('Please fill in all required fields');
    return;
  }

  // Validate scheduling mode
  if (newTask.schedulingMode === 'days') {
    if (newTask.days.length === 0) {
      alert('Please select at least one day');
      return;
    }
  } else if (newTask.schedulingMode === 'dates') {
    if (!newTask.selectedDate) {
      alert('Please select a date');
      return;
    }
  }

  // Prepare task data based on scheduling mode
  let taskData = { ...newTask, department: currentDepartment };
  
  if (newTask.schedulingMode === 'dates') {
    // Extract day from selected date
    taskData.days = extractDayFromDate(newTask.selectedDate);
    taskData.repeat = false;
    
    // Set custom creation date to one day before the selected date
    taskData.customCreationDate = getOneDayBefore(newTask.selectedDate);
  }

  // Convert local times to GMT before sending
  const taskDataWithGMT = {
    ...taskData,
    success_failure_window: {
      start: convertLocalTimeToGMT(taskData.success_failure_window.start),
      end: convertLocalTimeToGMT(taskData.success_failure_window.end)
    }
  };

  // Remove frontend-only fields
  delete taskDataWithGMT.schedulingMode;
  delete taskDataWithGMT.selectedDate;

  createTask(taskDataWithGMT).then(() => {
    alert('Task created successfully');
    resetTaskForm();
    loadTasks(currentDepartment);
    loadScheduledTasks(currentDepartment);
  }).catch((error) => {
    const errorMessage = error.response?.data?.error || error.response?.data?.msg || 'Failed to create task';
    alert(errorMessage);
  });
};
```
</details>

### 2. API Layer

<details>
<summary><strong>api.js</strong> - API service call</summary>

```jsx
export const createTask = (taskData) => API.post('/admin/tasks/create', taskData);
```
</details>

### 3. Backend Route Handler

<details>
<summary><strong>admin_routes.py</strong> - Route registration</summary>

```python
admin_bp.route("/admin/tasks/create", methods=["POST"])(TaskController.create_task)
```
</details>

### 4. Backend Controller

<details>
<summary><strong>TaskController.create_task</strong> - Request handling and validation</summary>

```python
@staticmethod
@admin_required
def create_task(payload):
    data = request.json
    if not data:
        return jsonify({"error": "No data provided"}), 400

    try:
        result = TaskService.create_task(data, payload["user"]["email"])
        return jsonify({"message": result["message"], "task_id": result["task_id"]}), 201
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": f"Error creating task: {str(e)}"}), 500
```
</details>

### 5. Backend Service

<details>
<summary><strong>TaskService.create_task</strong> - Business logic and validation</summary>

```python
@staticmethod
def create_task(task_data, created_by_email):
    required_fields = ["title", "description", "assigned_to", "success_failure_window", "days"]
    
    for field in required_fields:
        if field not in task_data:
            raise ValueError(f"Missing required field: {field}")
    
    if not task_data.get("days") or len(task_data.get("days", [])) == 0:
        raise ValueError("At least one day must be selected")
    
    valid_days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    for day in task_data.get("days", []):
        if day not in valid_days:
            raise ValueError(f"Invalid day: {day}")
        
    time_window = task_data.get("success_failure_window", {})
    if not time_window.get("start") or not time_window.get("end"):
        raise ValueError("Start and end times are required")

    validation_result = TaskService.validate_time_format(
        time_window.get("start"),
        time_window.get("end")
    )
    if not validation_result["valid"]:
        raise ValueError(validation_result["error"])

    task_data["created_by"] = created_by_email

    result = TaskModel.create_task(task_data)

    # Send notifications to assigned users
    created_by_user = UserModel.get_user_by_email(created_by_email)
    created_by_name = created_by_user.get('name', created_by_email) if created_by_user else created_by_email

    notification_data = {
        "task_id": result["task_id"],
        "task_title": task_data["title"],
        "assigned_by": created_by_email,
        "assigned_by_name": created_by_name,
        "assigned_to": task_data["assigned_to"],
        "department": task_data.get("department", ""),
        "days": task_data["days"],
        "time_window": task_data["success_failure_window"]
    }

    NotificationService.send_notifications(
        user_emails=task_data["assigned_to"],
        notification_type="task_assigned",
        title="New Task Assigned",
        message_template="You have been assigned a new task: '{task_title}'",
        data=notification_data,
        exclude_users=[created_by_email],
        message_params={"task_title": task_data["title"]}
    )

    return {
        "message": "Task created successfully",
        "task_id": result["task_id"]
    }
```
</details>

### 6. Database Model

<details>
<summary><strong>TaskModel.create_task</strong> - Database operations</summary>

```python
@staticmethod
def create_task(data):
    task_id = TaskModel.generate_unique_task_id()
    creation_date = data.get("customCreationDate")
    if creation_date:
        # Parsing the ISO string and convert to datetime with timezone.utc timezone
        created_at = dt.fromisoformat(creation_date.replace('Z', '+00:00')).astimezone(timezone.utc)
    else:
        # Default behavior - using current time as datetime object
        created_at = dt.now(timezone.utc)

    task = {
        "task_id": task_id,
        "title": data["title"],
        "description": data["description"],
        "related_info": data.get("related_info", ""),
        "exchange": data.get("exchange", ""),
        "department": data.get("department", ""),
        "success_failure_window": data["success_failure_window"],
        "assigned_to": data["assigned_to"],
        "created_by": data.get("created_by", ""),
        "created_at": created_at,
        "days": data.get("days", []),
        "repeat": data.get("repeat", True),
        "task_active_notification_sent": False,
    }

    result = db.tasks.insert_one(task)

    return {"task_id": task_id, "inserted_id": result.inserted_id}
```
</details>

### 7. Notification System

<details>
<summary><strong>NotificationService.send_notifications</strong> - Notification dispatch</summary>

```python
@staticmethod
def send_notifications(
    user_emails,
    notification_type,
    title,
    message_template,
    data=None,
    exclude_users=None,
    message_params=None,
    emit_realtime=True
):
    if isinstance(user_emails, str):
        user_emails = [user_emails]

    # Create notifications
    notifications = NotificationModel.create_notifications_for_users(
        user_emails=user_emails,
        notification_type=notification_type,
        title=title,
        message_template=message_template,
        data=data,
        exclude_users=exclude_users,
        message_params=message_params
    )

    # Emit real-time notifications and send push notifications
    if emit_realtime:
        for notification in notifications:
            user_email = notification["user_email"]

            # Emit updated unread count
            unread_count = NotificationModel.get_unread_count(user_email)
            socketio.emit('unread_count_updated', {'count': unread_count}, to=user_email)

            # Send push notification
            PushService.send_push_notification(user_email, notification)

    return notifications
```
</details>

<details>
<summary><strong>NotificationModel.create_notifications_for_users</strong> - Database notification creation</summary>

```python
@staticmethod
def create_notifications_for_users(
    user_emails,
    notification_type,
    title,
    message_template,
    data=None,
    exclude_users=None,
    message_params=None
):
    notifications_created = []
    exclude_users = exclude_users or []
    message_params = message_params or {}

    if isinstance(user_emails, str):
        user_emails = [user_emails]

    for user_email in user_emails:
        if user_email not in exclude_users:
            try:
                formatted_message = message_template.format(**message_params)
            except KeyError as e:
                # Fallback to template if formatting fails
                formatted_message = message_template

            notification = NotificationModel.create_notification(
                user_email=user_email,
                notification_type=notification_type,
                title=title,
                message=formatted_message,
                data=data
            )
            notifications_created.append(notification)

    return notifications_created
```
</details>

## Key Features

### Task Properties
- **Title**: Required task name
- **Description**: Detailed task description
- **Related Info**: Additional context or links
- **Exchange**: Associated exchange or system
- **Department**: Department assignment
- **Time Window**: Start and end times for task execution
- **Assigned Users**: List of users responsible for the task
- **Scheduling**: Days of week or specific dates
- **Repeat**: Whether task repeats weekly


### Scheduling Modes
1. **Days Mode**: Task repeats on selected days of the week
2. **Dates Mode**: Task scheduled for specific date(s)

### Notifications
- Email notifications sent to assigned users
- Real-time push notifications
- Admin notifications for task creation

### Time Zone Handling
- Frontend times converted to GMT before sending to backend
- Backend stores all times in UTC
- Frontend converts GMT times back to local timezone for display