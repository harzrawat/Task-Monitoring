# Edit Task Feature

## Overview
The Edit Task feature allows administrators to modify existing task metadata (title, description, assignment, scheduling) and update task status. This feature provides both task details editing and real-time status updates.

## Route Flow Diagram

```mermaid
graph TD
    %% ===== Frontend Layer - Task Metadata Editing =====
    subgraph "Frontend Layer - Task Metadata Editing"
        A[Admin clicks Edit Task] --> B[TaskTable.jsx - Edit button]
        B --> C[EditTaskModal.jsx]
        C --> D[Load existing task data]
        D --> E[Display edit form]
        E --> F[User modifies task details]
        F --> G[Form validation]
        G --> H[handleSubmit function]
        H --> I[API call: updateTask]
        I --> J[Show success message]
        J --> K[Refresh task lists]
        K --> L[Close modal]
    end
    
    %% ===== Frontend Layer - Status Updates =====
    subgraph "Frontend Layer - Status Updates"
        M[User clicks Status Update] --> N[TaskTable.jsx - Status dropdown]
        N --> O[handleStatusUpdate function]
        O --> P[API call: updateTaskStatus / adminUpdateTaskStatus]
        P --> Q[Show success message]
        Q --> R[Refresh task lists]
        R --> S[Update UI]
    end
    
    %% ===== API Layer =====
    subgraph "API Layer"
        I --> T[api.js - PUT /admin/tasks/:task_id]
        P --> U[api.js - POST /user/tasks/update-status or /admin/tasks/update-status]
    end
    
    %% ===== Backend Layer - Task Metadata =====
    subgraph "Backend Layer - Task Metadata"
        T --> V[admin_routes.py - Route Handler]
        V --> W[TaskController.update_task]
        W --> X[TaskService.update_task]
        X --> Y[TaskModel.update_task]
    end
    
    %% ===== Backend Layer - Status Updates =====
    subgraph "Backend Layer - Status Updates"
        U --> Z[user_routes.py / admin_routes.py - Route Handler]
        Z --> AA[TaskController.update_task_status]
        AA --> BB[TaskService.update_task_status]
        BB --> CC[TaskModel.get_task_by_task_id]
        CC --> DD[TaskModel.update_status]
    end
    
    %% ===== Database Layer =====
    subgraph "Database Layer"
        Y --> EE[(Tasks Collection)]
        EE --> FF[Update Task Document]
        FF --> GG[Modify Task Metadata]
        DD --> HH[(Actions Collection)]
        HH --> II[Update Action Record]
        II --> JJ[Add Status Trail]
        JJ --> KK[Store Status History]
    end
    
    %% ===== Styling =====
    classDef frontend fill:#eef8ff,stroke:#5aa3ff,color:#113d7a,font-weight:bold;
    classDef api fill:#fff7e6,stroke:#ffa726,color:#7a4a11,font-weight:bold;
    classDef backend fill:#e8f5e9,stroke:#66bb6a,color:#1b5e20,font-weight:bold;
    classDef database fill:#fef7ff,stroke:#9333ea,stroke-width:2px,color:#581c87,font-weight:bold;
    classDef response fill:#f3e5f5,stroke:#ab47bc,color:#4a148c,font-weight:bold;

    class A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S frontend;
    class T,U api;
    class V,W,X,Y,Z,AA,BB,CC,DD backend;
    class EE,FF,GG,HH,II,JJ,KK database;
```

## Code Flow Details

### 1. Frontend Components Sequence

<details>
<summary><strong>TaskTable.jsx</strong> - Edit button trigger</summary>

```jsx
const TaskTable = ({ tasks, onTaskUpdate, onTaskEdit, isHistorical = false }) => {
  const { user, currentRole } = useContext(AuthContext);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState({});

  const isAdmin = currentRole === 'admin' || currentRole === 'superadmin';

  const handleStatusUpdate = async (task, newStatus) => {
    // Prevent status updates for historical tasks
    if (isHistorical) {
      logger.warn('Attempted to update status of historical task', null, {
        taskId: task._id,
        operation: 'updateTaskStatus'
      });
      return;
    }

    // Prevent status updates on inactive tasks for non-admin users only
    if (!task.is_active && !isAdmin) {
      logger.warn('Non-admin user attempted to update inactive task status', null, {
        taskId: task._id,
        userId: user?.email,
        operation: 'updateTaskStatus'
      });
      return;
    }

    // Prevent multiple simultaneous updates for the same task
    if (updatingStatus[task._id]) return;

    setUpdatingStatus(prev => ({ ...prev, [task._id]: true }));

    try {
      if (task.task_type === 'temporary') {
        await updateTemporaryTaskStatus(task._id, newStatus);
      } else if (isAdmin) {
        // Handle regular task status update by admin
        await adminUpdateTaskStatus(task.task_id || task._id, newStatus);
      } else {
        // Handle regular task status update by user
        await updateTaskStatus(task.task_id || task._id, newStatus);
      }

      // For status updates, we don't need manual refresh since WebSocket handles it
      if (onTaskUpdate && typeof onTaskUpdate === 'function' && !window.taskWebSocketEnabled) {
        onTaskUpdate();
      }
      
      logger.info('Task status updated successfully', null, {
        taskId: task._id,
        oldStatus: task.status,
        newStatus,
        operation: 'updateTaskStatus'
      });
      
    } catch (error) {
      console.error('Error updating task status:', error);
      const errorMessage = error.response?.data?.msg || 'Failed to update task status';
      alert(errorMessage);
    } finally {
      setUpdatingStatus(prev => ({ ...prev, [task._id]: false }));
    }
  };

  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <TaskCard
          key={task._id}
          task={task}
          onEdit={() => {
            setSelectedTask(task);
            setEditModalOpen(true);
          }}
          onStatusUpdate={(newStatus) => handleStatusUpdate(task, newStatus)}
          isAdmin={isAdmin}
          updatingStatus={updatingStatus[task._id]}
        />
      ))}
      
      <EditTaskModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        task={selectedTask}
        onTaskUpdated={onTaskUpdate}
      />
    </div>
  );
};
```
</details>

<details>
<summary><strong>EditTaskModal.jsx</strong> - Task editing form</summary>

```jsx
const EditTaskModal = ({ isOpen, onClose, task, onTaskUpdated }) => {
  const [editedTask, setEditedTask] = useState(task);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await updateTask(task.task_id, editedTask);
      alert('Task updated successfully');
      onTaskUpdated();
      onClose();
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to update task';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Task">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Task Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Task Title
          </label>
          <input
            type="text"
            value={editedTask.title}
            onChange={(e) => setEditedTask({...editedTask, title: e.target.value})}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            required
          />
        </div>

        {/* Task Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            value={editedTask.description}
            onChange={(e) => setEditedTask({...editedTask, description: e.target.value})}
            rows={3}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            required
          />
        </div>

        {/* Time Window */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Start Time
            </label>
            <input
              type="time"
              value={editedTask.success_failure_window?.start}
              onChange={(e) => setEditedTask({
                ...editedTask, 
                success_failure_window: {
                  ...editedTask.success_failure_window,
                  start: e.target.value
                }
              })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              End Time
            </label>
            <input
              type="time"
              value={editedTask.success_failure_window?.end}
              onChange={(e) => setEditedTask({
                ...editedTask, 
                success_failure_window: {
                  ...editedTask.success_failure_window,
                  end: e.target.value
                }
              })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              required
            />
          </div>
        </div>

        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? 'Updating...' : 'Update Task'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
```
</details>

### 2. API Layer

<details>
<summary><strong>api.js</strong> - API service calls</summary>

```jsx
// Update task metadata
export const updateTask = (taskId, taskData) => API.put(`/admin/tasks/${taskId}`, taskData);

// Update task status (admin)
export const adminUpdateTaskStatus = (taskId, status) => API.post('/admin/tasks/update-status', { 
  task_id: taskId, 
  status 
});

// Update task status (user)
export const updateTaskStatus = (taskId, status) => API.post('/user/tasks/update-status', { 
  task_id: taskId, 
  status 
});
```
</details>

### 3. Backend Route Handlers

<details>
<summary><strong>admin_routes.py</strong> - Admin task routes</summary>

```python
# Task editing routes
admin_bp.route("/admin/tasks/<task_id>", methods=["PUT"])(TaskController.update_task)
admin_bp.route("/admin/tasks/update-status", methods=["POST"])(TaskController.update_task_status)
```
</details>

<details>
<summary><strong>user_routes.py</strong> - User task routes</summary>

```python
# User task status update
user_bp.route("/user/tasks/update-status", methods=["POST"])(TaskController.update_task_status)
```
</details>

### 4. Backend Controllers

<details>
<summary><strong>TaskController.update_task</strong> - Task metadata update</summary>

```python
@staticmethod
@admin_required
def update_task(payload, task_id):
    if not task_id:
        return jsonify({"error": "Task ID is required"}), 400

    data = request.get_json()
    if not data:
        return jsonify({"error": "No data provided"}), 400

    try:
        message = TaskService.update_task(task_id, data)
        return jsonify({"message": message}), 200
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": f"Error updating task: {str(e)}"}), 500
```
</details>

<details>
<summary><strong>TaskController.update_task_status</strong> - Status update handler</summary>

```python
@staticmethod
@auth_required
def update_task_status(payload):
    """Unified method to update task status - accessible by both admin and users"""
    data = request.json
    if not data or "task_id" not in data or "status" not in data:
        return jsonify({"msg": "task_id and status are required"}), 400

    try:
        message = TaskService.update_task_status(payload["user"]["email"], data["task_id"], data["status"])
        return jsonify({"message": message}), 200
    except ValueError as e:
        return jsonify({"msg": str(e)}), 400
    except Exception as e:
        return jsonify({"msg": f"Error updating task status: {str(e)}"}), 500
```
</details>

### 5. Backend Services

<details>
<summary><strong>TaskService.update_task</strong> - Task metadata update logic</summary>

```python
@staticmethod
def update_task(task_id, update_data):
    required_fields = ['title', 'description', 'assigned_to', 'success_failure_window', 'days']
    for field in required_fields:
        if field not in update_data:
            raise ValueError(f"Missing required field: {field}")

    time_window = update_data.get('success_failure_window', {})
    if not time_window.get('start') or not time_window.get('end'):
        raise ValueError("Start and end times are required")
    
    if 'days' in update_data:
        if not update_data['days'] or len(update_data['days']) == 0:
            raise ValueError("At least one day must be selected")

    task = TaskModel.get_task_by_task_id(task_id)
    if not task:
        raise ValueError("Task not found")

    clean_update_data = {
        'title': update_data['title'],
        'description': update_data['description'],
        'related_info': update_data.get('related_info', ''),
        'assigned_to': update_data['assigned_to'],
        'success_failure_window': time_window,
        'exchange': update_data.get('exchange', ''),
        'days': update_data['days'],
        'repeat': update_data['repeat']
    }

    filtered_update_data = {k: v for k, v in clean_update_data.items()
                          if k not in ['status', 'comments', 'status_trail', 'date']}

    result = TaskModel.update_task(task_id, filtered_update_data)

    if result.modified_count == 0:
        raise ValueError("No changes made to task")

    return "Task updated successfully"
```
</details>

<details>
<summary><strong>TaskService.update_task_status</strong> - Status update logic</summary>

```python
@staticmethod
def update_task_status(user_email, task_id, status):
    current_date = datetime.now(timezone.utc)
    task = TaskModel.get_task_by_task_id(task_id)
    if not task:
        raise ValueError("Task not found")

    action = TaskModel.get_action_for_date(task_id, current_date)
    old_status = action.get('status', 'pending') if action else 'pending'

    result = TaskModel.update_status(task_id, user_email, status, current_date)

    if result.modified_count == 0:
        raise ValueError("Failed to update task status")

    changed_by_user = UserModel.get_user_by_email(user_email)
    changed_by_name = changed_by_user.get('name', user_email) if changed_by_user else user_email

    # Notify assigned users
    user_data = {
        "task_id": task_id,
        "task_title": task.get('title', 'Unknown Task'),
        "old_status": old_status,
        "new_status": status,
        "changed_by": user_email,
        "changed_by_name": changed_by_name,
        "date": current_date.isoformat(),
    }

    message_template = "Task '{task_title}' status changed from '{old_status}' to '{new_status}' by {changed_by_name}"

    message_params = {
        "task_title": task.get('title', 'Unknown Task'),
        "old_status": old_status,
        "new_status": status,
        "changed_by_name": changed_by_name,
        "date_str": current_date or ""
    }

    NotificationService.send_notifications(
        user_emails=task.get('assigned_to', []),
        notification_type="task_status_change",
        title="Task Status Updated",
        message_template=message_template,
        data=user_data,
        exclude_users=[user_email],
        message_params=message_params
    )

    # Emit real-time task status update to connected users
    TaskService._emit_task_status_update(task, old_status, status, changed_by_name, user_email)

    return "Task status updated successfully"
```
</details>

### 6. Database Models

<details>
<summary><strong>TaskModel.update_task</strong> - Task metadata update</summary>

```python
@staticmethod
def update_task(task_id, update_data):
    """Update task fixed information in tasks collection"""
    return db.tasks.update_one(
        {"task_id": task_id},
        {"$set": update_data}
    )
```
</details>

<details>
<summary><strong>TaskModel.update_status</strong> - Status update</summary>

```python
@staticmethod
def update_status(task_id, user_email, status, date_action):
    update_data = {
        "$set": {"status": status},
        "$push": {"status_trail": {"status": status, "email": user_email, "timestamp": dt.now(timezone.utc)}}
    }

    return db.actions.update_one(
        {"task_id": task_id, "date": date_action.date().isoformat()},
        update_data,
        upsert=True
    )
```
</details>

<details>
<summary><strong>TaskModel.get_task_by_task_id</strong> - Task existence check</summary>

```python
@staticmethod
def get_task_by_task_id(task_id):
    return TaskModel.aware_collection.find_one({"task_id": task_id})
```
</details>

### 7. Real-time Updates

<details>
<summary><strong>TaskService._emit_task_status_update</strong> - WebSocket emission</summary>

```python
@staticmethod
def _emit_task_status_update(task, old_status, new_status, changed_by_name, changed_by_email):
    """Emit real-time task status update to connected users"""
    try:
        task_update_data = {
            'task_id': task.get('task_id'),
            'title': task.get('title', 'Unknown Task'),
            'old_status': old_status,
            'new_status': new_status,
            'changed_by': changed_by_email,
            'changed_by_name': changed_by_name,
            'timestamp': datetime.now(timezone.utc).isoformat(),
            'assigned_to': task.get('assigned_to', []),
            'department': task.get('department')
        }

        # Emit to assigned users (their personal rooms)
        for user_email in task.get('assigned_to', []):
            socketio.emit('task_status_updated', task_update_data, to=f"user_{user_email}")

        # Emit to department room if task has department
        if task.get('department'):
            socketio.emit('task_status_updated', task_update_data, to=f"department_{task['department']}")

        # Emit to admin room for all task updates
        socketio.emit('task_status_updated', task_update_data, to="admin_tasks")
        print(f"Emitted task status update to admin_tasks room: {task_update_data['task_id']} -> {task_update_data['new_status']}")

    except Exception as e:
        print(f"Error emitting task status update: {str(e)}")
```
</details>

## Key Features

### Editable Task Properties
- **Title**: Task name (required)
- **Description**: Detailed task description (required)
- **Related Info**: Additional context or links
- **Exchange**: Associated exchange or system
- **Assigned Users**: List of users responsible for the task
- **Time Window**: Start and end times for task execution
- **Department**: Department assignment

### Task Status Options
- **pending**: Task is waiting to be started
- **success**: Task completed successfully
- **failed**: Task failed during execution
- **debugging**: Task is being debugged
- **missed**: Task was not completed within time window


### Real-time Features
- **Live Updates**: Task changes appear instantly across all connected users
- **WebSocket Rooms**: Separate rooms for users, departments, and admins
- **Status Trail**: Complete history of status changes with timestamps


## Validation Rules

### Status Update Validation
- Historical tasks cannot be updated
- Non-admin users cannot update inactive tasks

### Access Control
- Only admins/superadmins can edit task metadata
- Users can only update status of tasks assigned to them
- Admins can update status of any task in their department
- Superadmins have full access to all tasks
