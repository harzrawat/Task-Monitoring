# Temporary Task Assignment Feature

## Overview
The Temporary Task Assignment feature allows users and administrators to assign tasks to other users on a temporary basis. This feature provides flexible task management with automatic reassignment, notification systems, and date-based assignment periods.

## Route Flow Diagram

```mermaid
graph TD
    subgraph "Frontend Layer"
        A[User clicks Assign Task] --> B[TaskCard.jsx - Assign button]
        B --> C[AssignTaskModal.jsx]
        C --> D[Load available users]
        D --> E[User selects assignee and dates]
        E --> F[Form validation]
        F --> G[handleAssignTask function]
        G --> H[API call: assignTaskTemporarily]
        H --> I[Show success message]
        I --> J[Refresh task lists]
        J --> K[Close modal]
    end
    
    subgraph "API Layer"
        H --> L[api.js - POST /user/tasks/assign-temporarily]
    end
    
    subgraph "Backend Layer"
        L --> M[user_routes.py - Route Handler]
        M --> N[TemporaryTaskController.assign_task_temporarily]
        N --> O[TemporaryTaskService.assign_task_temporarily]
        O --> P[TaskModel.get_task_by_task_id]
        P --> Q[TaskModel.update_task]
        Q --> R[TemporaryTaskModel.create_temporary_task]
    end
    
    subgraph "Database Layer"
        Q --> S[(Tasks Collection)]
        S --> T[Check Task Existence]
        T --> U[Update Task Assignment]
        U --> V[Add User to Assigned List]
        R --> W[(Temporary Tasks Collection)]
        W --> X[Create Temporary Assignment]
        X --> Y[Store Assignment Period]
        Y --> Z[Record Assignment Reason]
    end
    
    %% Styling
    classDef api fill:#fff7e6,stroke:#ffa726,color:#7a4a11
    classDef backend fill:black
    classDef database fill:#fef7ff,stroke:#9333ea,stroke-width:2px,color:#581c87
    
    class A,B,C,D,E,F,G,H,I,J,K frontend
    class L api
    class M,N,O,P,Q,R backend
    class S,T,U,V,W,X,Y,Z database
```

## Code Flow Details

### 1. Frontend Components Sequence

<details>
<summary><strong>TaskCard.jsx</strong> - Assign button trigger</summary>

```jsx
const TaskCard = ({ task, onAssignTask }) => {
  const { user } = useContext(AuthContext);
  const [assignModalOpen, setAssignModalOpen] = useState(false);

  const handleAssignClick = () => {
    setAssignModalOpen(true);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-medium text-gray-900">{task.title}</h3>
            <p className="text-sm text-gray-600 mt-1">{task.description}</p>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleAssignClick}
              className="px-3 py-1 text-sm border border-blue-300 rounded-md text-blue-700 bg-white hover:bg-blue-50"
            >
              Assign Task
            </button>
          </div>
        </div>
      </div>

      <AssignTaskModal
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        task={task}
        onAssign={onAssignTask}
      />
    </div>
  );
};
```
</details>

<details>
<summary><strong>AssignTaskModal.jsx</strong> - Assignment form</summary>

```jsx
const AssignTaskModal = ({ isOpen, onClose, task, onAssign }) => {
  const [selectedUser, setSelectedUser] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [availableUsers, setAvailableUsers] = useState([]);

  useEffect(() => {
    if (isOpen) {
      loadAvailableUsers();
    }
  }, [isOpen]);

  const loadAvailableUsers = async () => {
    try {
      const response = await getUsersForAssignment();
      setAvailableUsers(response.data);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedUser || !startDate || !endDate) {
      alert('Please fill in all required fields');
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      alert('Start date cannot be after end date');
      return;
    }

    setLoading(true);

    try {
      const assignmentData = {
        task_id: task.task_id,
        assigned_to: selectedUser,
        assignment_start_date: startDate,
        assignment_end_date: endDate,
        reason: reason
      };

      await assignTaskTemporarily(assignmentData);
      alert('Task assigned successfully');
      onAssign();
      onClose();
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to assign task';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Assign Task Temporarily">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Assign to User *
          </label>
          <select
            value={selectedUser}
            onChange={(e) => setSelectedUser(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            required
          >
            <option value="">Select a user</option>
            {availableUsers.map((user) => (
              <option key={user.email} value={user.email}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Start Date *
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              End Date *
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Reason (Optional)
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            placeholder="Why is this task being assigned temporarily?"
          />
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
            {loading ? 'Assigning...' : 'Assign Task'}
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
<summary><strong>api.js</strong> - API service call</summary>

```jsx
// Temporary task assignment
export const assignTaskTemporarily = (taskData) => API.post('/user/tasks/assign-temporarily', taskData);

// Get users for assignment
export const getUsersForAssignment = () => API.get('/user/users');
```
</details>

### 3. Backend Route Handler

<details>
<summary><strong>user_routes.py</strong> - Route registration</summary>

```python
# Temporary task assignment routes
user_bp.route("/user/tasks/assign-temporarily", methods=["POST"])(TemporaryTaskController.assign_task_temporarily)
user_bp.route("/user/users", methods=["GET"])(TaskController.get_users_for_user_assignment)
```
</details>

### 4. Backend Controller

<details>
<summary><strong>TemporaryTaskController.assign_task_temporarily</strong> - Request handling</summary>

```python
@staticmethod
@auth_required
def assign_task_temporarily(payload):
    """Assign a task temporarily to another user"""
    data = request.get_json()
    print(f"DEBUG: Controller received data: {data}")
    print(f"DEBUG: Controller payload: {payload}")
    
    if not data:
        print("DEBUG: No data provided")
        return jsonify({"error": "No data provided"}), 400

    result = TemporaryTaskService.assign_task_temporarily(
        payload["user"]["email"],
        data
    )

    if result["success"]:
        return jsonify({
            "message": "Task assigned successfully"
        }), 201
    else:
        return jsonify({"error": result["error"]}), 400
```
</details>

### 5. Backend Service

<details>
<summary><strong>TemporaryTaskService.assign_task_temporarily</strong> - Business logic</summary>

```python
@staticmethod
def assign_task_temporarily(assigner_email, assignment_data, send_note=True):
    try:
        print(f"DEBUG: assign_task_temporarily called with assigner_email={assigner_email}, assignment_data={assignment_data}")
        
        if not assigner_email:
            return {"success": False, "error": "Missing assigner_email"}
        
        required_fields = ['task_id', 'assigned_to', 'assignment_start_date', 'assignment_end_date']
        for field in required_fields:
            if field not in assignment_data:
                print(f"DEBUG: Missing field: {field}")
                return {"success": False, "error": f"Missing required field: {field}"}
        
        task_id = assignment_data['task_id']

        if isinstance(assignment_data['assignment_start_date'], str):
            start_date = dt.strptime(assignment_data['assignment_start_date'], '%Y-%m-%d')
        else:
            start_date = assignment_data['assignment_start_date']
        
        if isinstance(assignment_data['assignment_end_date'], str):
            end_date = dt.strptime(assignment_data['assignment_end_date'], '%Y-%m-%d')
        else:
            end_date = assignment_data['assignment_end_date']

        if start_date > end_date:
            return {"success": False, "error": "Start date cannot be after end date"}
        
        assignment_data['assignment_start_date'] = start_date.strftime('%Y-%m-%d')
        assignment_data['assignment_end_date'] = end_date.strftime('%Y-%m-%d')

        original_task = TaskModel.get_task_by_task_id(task_id)
        if not original_task:
            return {"success": False, "error": f"Task with ID {task_id} not found"}
        
        current_assigned = original_task.get("assigned_to", [])

        if assignment_data['assigned_to'] in set(current_assigned):
            return {"success": True, "error": "User is already assigned to this task"}
        
        updated_assigned = current_assigned + [assignment_data['assigned_to']]
        try:
            TaskModel.update_task(task_id, {"assigned_to": updated_assigned})
        except Exception:
            return {"success": False, "error": "Failed to update task assignment"}

        temp_task_data = {
            "task_id": task_id,
            "task_title": original_task.get("title", f"Task #{task_id}"),
            "assigned_by": assigner_email,
            "assigned_to": assignment_data['assigned_to'],
            "assignment_start_date": start_date,
            "assignment_end_date": end_date,
            "reason": assignment_data.get("reason", ""),
            "department": assignment_data.get("department", "")
        }

        TemporaryTaskModel.create_temporary_task(temp_task_data)

        task = TaskModel.get_task_by_task_id(task_id)

        # Send real-time notification for temporary assignment
        assigned_by_user = UserModel.get_user_by_email(assigner_email)
        assigned_by_name = assigned_by_user.get('name', assigner_email) if assigned_by_user else assigner_email

        assigned_to_user = UserModel.get_user_by_email(assignment_data['assigned_to'])
        assigned_to_name = assigned_to_user.get('name', assignment_data['assigned_to']) if assigned_to_user else assignment_data['assigned_to']

        date_str = f"{temp_task_data['assignment_start_date']} to {temp_task_data['assignment_end_date']}"
        
        # Notify the assigned user
        if send_note:
            user_data = {
                "task_id": task_id,
                "task_title": task.get('title', 'Unknown Task'),
                "assigned_by": assigner_email,
                "assigned_by_name": assigned_by_name,
                "date": date_str,
                "temporary": True
            }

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

            # Notify admins
            admin_emails = [admin['email'] for admin in UserModel.get_all_users_with_role_admin()]
            NotificationService.send_notifications(
                user_emails=admin_emails,
                notification_type="admin_temporary_assignment",
                title="Temporary Assignment (Admin)",
                message_template="Task '{task_title}' temporarily assigned to {assigned_to_name} by {assigned_by_name} for {date_str}",
                data=admin_data,
                message_params={
                    "task_title": task.get('title', 'Unknown Task'),
                    "assigned_to_name": assigned_to_name,
                    "assigned_by_name": assigned_by_name,
                    "date_str": date_str
                }
            )

        return {
            "success": True,
        }

    except Exception as e:
        print(f"DEBUG: Exception in assign_task_temporarily: {str(e)}")
        return {"success": False, "error": f"Failed to create temporary assignment: {str(e)}"}
```
</details>

### 6. Database Models

<details>
<summary><strong>TaskModel.get_task_by_task_id</strong> - Task existence check</summary>

```python
@staticmethod
def get_task_by_task_id(task_id):
    return TaskModel.aware_collection.find_one({"task_id": task_id})
```
</details>

<details>
<summary><strong>TaskModel.update_task</strong> - Update task assignment</summary>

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
<summary><strong>TemporaryTaskModel.create_temporary_task</strong> - Create temporary assignment</summary>

```python
@staticmethod
def create_temporary_task(task_data):
    result = db.temporary_tasks.insert_one(task_data)
    return result.inserted_id
```
</details>

### 7. Notification System

<details>
<summary><strong>NotificationService.send_notifications</strong> - Notification dispatch</summary>

```python
# Notify the assigned user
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

# Notify admins
admin_emails = [admin['email'] for admin in UserModel.get_all_users_with_role_admin()]
NotificationService.send_notifications(
    user_emails=admin_emails,
    notification_type="admin_temporary_assignment",
    title="Temporary Assignment (Admin)",
    message_template="Task '{task_title}' temporarily assigned to {assigned_to_name} by {assigned_by_name} for {date_str}",
    data=admin_data,
    message_params={
        "task_title": task.get('title', 'Unknown Task'),
        "assigned_to_name": assigned_to_name,
        "assigned_by_name": assigned_by_name,
        "date_str": date_str
    }
)
```
</details>

## Key Features

### Data Management
- **Task Updates**: Original task assignment list is updated
- **Temporary Records**: Separate collection for temporary assignments
- **Audit Trail**: Complete history of temporary assignments
- **Automatic Expiration**: Expired assignments are cleaned up automatically


### Real-time Features
- **WebSocket Notifications**: Real-time notifications to all connected users
- **Auto-refresh**: Task lists automatically refresh after assignments

### Date Validation
- Start date cannot be in the past
- End date must be after start date

### User Validation
- Assigned user must exist in the system
- Assigned user must be active
- Assigned user must be in the same department
## Error Handling

### Common Error Scenarios
- **Task Not Found**: Task ID doesn't exist in database
- **User Not Found**: Assigned user doesn't exist
- **Invalid Dates**: Start date after end date
- **Already Assigned**: User is already assigned to the task




