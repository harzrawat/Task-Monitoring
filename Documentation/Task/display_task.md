# Display Task Feature

## Overview
The Display Task feature provides comprehensive task viewing capabilities across different user roles. It includes task lists, detailed task views, filtering, and real-time updates with role-based access control.

## Route Flow Diagram

```mermaid
graph TD
    subgraph "Frontend Layer"
        A[User accesses Dashboard] --> B[DashboardUser.jsx / DashboardAdmin.jsx]
        B --> C[TabbedTaskDashboard.jsx]
        C --> D[useEffect - Load tasks]
        D --> E[API call: getUserTasks / getAllTasks]
        E --> F[TaskTable.jsx - Display tasks]
        F --> G[TaskCard.jsx - Individual task]
        G --> H[TaskFilters.jsx - Filtering]
        H --> I[Real-time updates via WebSocket]
        I --> J[Display task list]
        J --> K[Real-time WebSocket connection]
        K --> L[Live task updates]
        L --> M[Auto-refresh task lists]
    end
    
    subgraph "API Layer"
        E --> N[api.js - GET /user/tasks or /admin/tasks]
    end
    
    subgraph "Backend Layer"
        N --> O[user_routes.py / admin_routes.py - Route Handler]
        O --> P[TaskController.get_user_tasks / get_all_tasks]
        P --> Q[TaskService.get_user_tasks / get_all_tasks]
        Q --> R[TaskModel.get_all_tasks_by_user / get_all_tasks_simple]
        R --> S[TaskModel.get_action_for_date]
    end
    
    subgraph "Database Layer"
        S --> T[(Tasks Collection)]
        T --> U[Query Task Documents]
        U --> V[Filter by Department/User]
        V --> W[(Actions Collection)]
        W --> X[Query Action Records]
        X --> Y[Get Status & Comments]
        Y --> Z[Process Task Data]
    end
    
    %% Styling
    classDef get fill:#eef8ff,stroke:#5aa3ff,color:#113d7a;
    classDef post fill:#fff7e6,stroke:#ffa726,color:#7a4a11;
    classDef database fill:#fef7ff,stroke:#9333ea,stroke-width:2px,color:#581c87;
```

## Code Flow Details

### 1. Frontend Components Sequence

<details>
<summary><strong>DashboardUser.jsx</strong> - Main user dashboard</summary>

```jsx
const DashboardUser = () => {
  const { user, currentDepartment, currentRole, departmentRoles } = useContext(AuthContext);
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState('your-tasks');
  const [yourTasks, setYourTasks] = useState([]);
  const [allTemporaryTasks, setAllTemporaryTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInitialData();
  }, [user]);

  useEffect(() => {
    if (currentDepartment) {
      loadUserTasks();
    }
  }, [currentDepartment]);

  const loadUserTasks = async () => {
    if (!user?.email || !currentDepartment) return;

    try {
      const tasksResponse = await getUserTasks(currentDepartment);
      setYourTasks(tasksResponse.data || tasksResponse || []);
    } catch (error) {
      logger.apiError('loadUserTasks', error, {
        userId: user?.email,
        department: currentDepartment,
        operation: 'getUserTasks'
      });
      setError('Failed to load tasks. Please try again.');
    }
  };

  // Real-time task updates
  useRealTimeTaskList(yourTasks, setYourTasks);

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardLayout>
        <TabbedTaskDashboard user={user} />
      </DashboardLayout>
    </div>
  );
};
```
</details>

<details>
<summary><strong>TabbedTaskDashboard.jsx</strong> - Task dashboard with tabs</summary>

```jsx
const TabbedTaskDashboard = ({ user }) => {
  const { theme, colors } = useTheme();
  const { currentDepartment } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('your-tasks');
  const [yourTasks, setYourTasks] = useState([]);
  const [allTemporaryTasks, setAllTemporaryTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadYourTasks = async () => {
    try {
      const response = await getUserTasks();
      setYourTasks(response.data);
    } catch (error) {
      console.error('Error loading your tasks:', error);
      setError('Failed to load your tasks');
    }
  };

  const loadTemporaryTasks = async () => {
    try {
      const response = await getAllUserTemporaryTasks(currentDepartment);
      setAllTemporaryTasks(response.data);
    } catch (error) {
      console.error('Error loading temporary tasks:', error);
      setError('Failed to load temporary tasks');
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([loadYourTasks(), loadTemporaryTasks()]);
      setLoading(false);
    };
    loadData();
  }, [currentDepartment]);

  return (
    <div className="space-y-6">
      <TaskTabs activeTab={activeTab} onTabChange={setActiveTab} />
      
      {activeTab === 'your-tasks' && (
        <TaskTable 
          tasks={filteredYourTasks} 
          onTaskUpdate={loadYourTasks}
          loading={loading}
        />
      )}
      
      {activeTab === 'temporary-tasks' && (
        <TemporaryTasksTable 
          tasks={filteredTemporaryTasks}
          onTaskUpdate={loadTemporaryTasks}
          loading={loading}
        />
      )}
    </div>
  );
};
```
</details>

<details>
<summary><strong>TaskTable.jsx</strong> - Task list display</summary>

```jsx
const TaskTable = ({ tasks, onTaskUpdate, onTaskEdit, isHistorical = false }) => {
  const { user, currentRole } = useContext(AuthContext);
  const { colors } = useTheme();
  const [expandedTaskId, setExpandedTaskId] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState({});

  const isAdmin = currentRole === 'admin' || currentRole === 'superadmin';

  // Real-time task updates
  const handleTaskStatusUpdate = React.useCallback((updateData) => {
    console.log('TaskTable received real-time update:', updateData);
    
    if (updateData.changed_by !== user?.email) {
      console.log(`Task "${updateData.title}" status changed to "${updateData.new_status}" by ${updateData.changed_by_name}`);
    }
    
    if (onTaskUpdate) {
      onTaskUpdate();
    }
  }, [user?.email, onTaskUpdate]);

  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <TaskCard
          key={task._id}
          task={task}
          isExpanded={expandedTaskId === task._id}
          onExpand={() => setExpandedTaskId(expandedTaskId === task._id ? null : task._id)}
          onStatusUpdate={(newStatus) => handleStatusUpdate(task, newStatus)}
          onEdit={() => {
            setSelectedTask(task);
            setEditModalOpen(true);
          }}
          onDelete={() => {
            setSelectedTask(task);
            setDeleteModalOpen(true);
          }}
          isAdmin={isAdmin}
          updatingStatus={updatingStatus[task._id]}
        />
      ))}
    </div>
  );
};
```
</details>

<details>
<summary><strong>TaskCard.jsx</strong> - Individual task display</summary>

```jsx
const TaskCard = ({ 
  task, 
  isExpanded, 
  onExpand, 
  onStatusUpdate, 
  onEdit, 
  onDelete, 
  isAdmin,
  updatingStatus 
}) => {
  const { colors } = useTheme();
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');

  const handleStatusChange = async (newStatus) => {
    try {
      await updateTaskStatus(task.task_id, newStatus);
      onStatusUpdate(newStatus);
    } catch (error) {
      console.error('Error updating task status:', error);
      alert('Failed to update task status');
    }
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm border ${colors.border.primary} overflow-hidden`}>
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h3 className={`text-lg font-semibold ${colors.text.primary}`}>
              {task.title}
            </h3>
            <p className={`text-sm ${colors.text.secondary} mt-1`}>
              {task.description}
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <StatusBadge status={task.status} />
            <button
              onClick={onExpand}
              className="text-gray-400 hover:text-gray-600"
            >
              {isExpanded ? (
                <ChevronUpIcon className="h-5 w-5" />
              ) : (
                <ChevronDownIcon className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {isExpanded && (
          <div className="mt-4 space-y-4">
            <TaskDetails task={task} />
            <TaskActions 
              task={task}
              onStatusChange={handleStatusChange}
              onEdit={onEdit}
              onDelete={onDelete}
              isAdmin={isAdmin}
              updatingStatus={updatingStatus}
            />
            <TaskComments 
              task={task}
              showComments={showComments}
              setShowComments={setShowComments}
              newComment={newComment}
              setNewComment={setNewComment}
            />
          </div>
        )}
      </div>
    </div>
  );
};
```
</details>

### 2. API Layer

<details>
<summary><strong>api.js</strong> - API service calls</summary>

```jsx
// Get user tasks
export const getUserTasks = (department) => API.get('/user/tasks', { 
  params: { department } 
});

// Get all tasks (admin)
export const getAllTasks = (department) => API.get('/admin/tasks', { 
  params: { department } 
});

// Get temporary tasks
export const getAllUserTemporaryTasks = (department) => API.get('/user/temporary-tasks/my-tasks', { 
  params: { department } 
});
```
</details>

### 3. Backend Route Handlers

<details>
<summary><strong>user_routes.py</strong> - User task routes</summary>

```python
# User task routes
user_bp.route("/user/tasks", methods=["GET"])(TaskController.get_user_tasks)
user_bp.route("/user/temporary-tasks/my-tasks", methods=["GET"])(TemporaryTaskController.get_user_temporary_tasks)
```
</details>

<details>
<summary><strong>admin_routes.py</strong> - Admin task routes</summary>

```python
# Admin task routes
admin_bp.route("/admin/tasks", methods=["GET"])(TaskController.get_all_tasks)
admin_bp.route("/admin/scheduled-tasks", methods=["GET"])(AdminController.get_scheduled_tasks)
```
</details>

### 4. Backend Controllers

<details>
<summary><strong>TaskController.get_user_tasks</strong> - User task retrieval</summary>

```python
@staticmethod
@auth_required
def get_user_tasks(payload):
    try:
        department = request.args.get('department')
        tasks = TaskService.get_user_tasks(payload["user"]["email"], department)
        return jsonify(tasks), 200
    except Exception as e:
        return jsonify({"error": f"Error fetching user tasks: {str(e)}"}), 500
```
</details>

<details>
<summary><strong>TaskController.get_all_tasks</strong> - Admin task retrieval</summary>

```python
@staticmethod
@admin_required
def get_all_tasks(payload):
    try:
        department = request.args.get('department')
        tasks = TaskService.get_all_tasks(department=department)
        return jsonify(tasks), 200
    except Exception as e:
        return jsonify({"msg": f"Error fetching tasks: {str(e)}"}), 500
```
</details>

### 5. Backend Services

<details>
<summary><strong>TaskService.get_user_tasks</strong> - User task processing</summary>

```python
@staticmethod
def get_user_tasks(user_email, department=None):
    all_tasks = TaskModel.get_all_tasks_by_user(user_email, department)
    current_date = datetime.now(timezone.utc)
    current_time = datetime.now(timezone.utc).time()
    current_time_str = current_time.strftime("%H:%M")

    processed_tasks = []
    for task in all_tasks:
        if not TaskService.is_task_active_for_day(task, current_date):
            continue 
        processed_task = TaskService.process_task_with_actions(task, current_date)

        activity_status = TaskService.calculate_task_activity_status(processed_task, current_time_str)
        processed_task["is_active"] = activity_status["is_active"]

        if activity_status["expired"] and processed_task.get("status") in ["pending", "debugging"]:
            # Change debugging, pending to missed when expired
            TaskModel.update_status(processed_task["task_id"], "SYSTEM", "missed", current_date)
            processed_task["status"] = "missed"

        processed_task["_id"] = str(processed_task["_id"])
        processed_task["task_type"] = "regular"
        processed_task["assigned_by"] = "admin"

        processed_tasks.append(processed_task)

    return processed_tasks
```
</details>

<details>
<summary><strong>TaskService.get_all_tasks</strong> - Admin task processing</summary>

```python
@staticmethod
def get_all_tasks(department=None):
    all_tasks = TaskModel.get_all_tasks_simple(department=department)
    current_date = datetime.now(timezone.utc)
    current_time = datetime.now(timezone.utc).time()
    current_time_str = current_time.strftime("%H:%M")

    processed_tasks = []
    for task in all_tasks:
        if not TaskService.is_task_active_for_day(task, current_date):
            continue 
        processed_task = TaskService.process_task_with_actions(task, current_date)

        activity_status = TaskService.calculate_task_activity_status(processed_task, current_time_str)
        processed_task["is_active"] = activity_status["is_active"]

        if activity_status["expired"] and processed_task.get("status") in ["pending", "debugging"]:
            # Change debugging, pending to missed when expired
            TaskModel.update_status(processed_task["task_id"], "SYSTEM", "missed", current_date)
            processed_task["status"] = "missed"

        processed_task["_id"] = str(processed_task["_id"])
        processed_task["task_type"] = "regular"
        processed_task["assigned_by"] = "admin"

        processed_tasks.append(processed_task)

    return processed_tasks
```
</details>

### 6. Database Models

<details>
<summary><strong>TaskModel.get_all_tasks_by_user</strong> - User task query</summary>

```python
@staticmethod
def get_all_tasks_by_user(user_email, department=None):
    query = {"assigned_to": user_email}
    if department:
        query["department"] = department
    return list(TaskModel.aware_collection.find(query))
```
</details>

<details>
<summary><strong>TaskModel.get_all_tasks_simple</strong> - All tasks query</summary>

```python
@staticmethod
def get_all_tasks_simple(department=None):
    query = {}
    if department:
        query["department"] = department
    return list(TaskModel.aware_collection.find(query))
```
</details>

<details>
<summary><strong>TaskModel.get_action_for_date</strong> - Action data retrieval</summary>

```python
@staticmethod
def get_action_for_date(task_id, date_obj):
    return TaskModel.actions_aware_collection.find_one({
        "task_id": task_id,
        "date": date_obj.date().isoformat()
    })
```
</details>

### 7. Real-time Updates

<details>
<summary><strong>useRealTimeTaskUpdates.js</strong> - WebSocket connection</summary>

```jsx
export const useRealTimeTaskUpdates = (tasks, setTasks) => {
  const { user } = useContext(AuthContext);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!user?.email) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    // Connect to WebSocket
    const socket = io(API_BASE_URL, {
      auth: { token }
    });

    socket.on('connect', () => {
      console.log('Connected to task updates WebSocket');
    });

    socket.on('task_status_updated', (updateData) => {
      console.log('Received task status update:', updateData);
      
      setTasks(prevTasks => {
        return prevTasks.map(task => {
          if (task.task_id === updateData.task_id) {
            return {
              ...task,
              status: updateData.new_status,
              comments: updateData.comments || task.comments
            };
          }
          return task;
        });
      });
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from task updates WebSocket');
    });

    socketRef.current = socket;

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [user?.email]);

  return socketRef.current;
};
```
</details>

## Key Features

### Task Display Capabilities
- **Department Filtering**: Tasks filtered by user's department
- **Real-time Updates**: Live task status changes via WebSocket
- **Task Details**: Expandable task cards with full information

### Filtering and Sorting
- **Status Filters**: Filter by pending, success, failed, missed, debugging
- **Date Filters**: Filter by specific dates or date ranges
- **User Filters**: Filter by assigned users
- **Department Filters**: Filter by department
- **Search**: Text search across task titles

### Task Information Display
- **Basic Info**: Title, description, assigned users
- **Scheduling**: Days, time windows, repeat settings
- **Status History**: Complete status change trail
- **Comments**: Task comments with timestamps
- **Activity Status**: Current active/inactive state

## Validation Rules

### Access Control
- Users can only see tasks assigned to them
- Admins can see all tasks in their department
- Superadmins can see all tasks across departments
- Authentication required for all task access

### Data Processing
- Tasks filtered by current date and time
- Expired tasks automatically marked as missed

