# Delete Task Feature

## Overview
The Delete Task feature allows administrators to permanently remove tasks from the system. This operation deletes both the task definition and all associated action records, with proper confirmation and notification mechanisms.

## Route Flow Diagram

```mermaid
graph TD
    %% ===== Frontend Layer =====
    subgraph "Frontend Layer"
        A[Admin clicks Delete Task] --> B[TaskTable.jsx - Delete button]
        B --> C[DeleteConfirmModal.jsx]
        C --> D[Show confirmation dialog]
        D --> E{User confirms?}
        E -->|No| F[Cancel deletion]
        E -->|Yes| G[handleDelete function]
        G --> H[API call: deleteTask]
        H --> I[Show success message]
        I --> J[Refresh task lists]
        J --> K[Close modal]
    end
    
    %% ===== API Layer =====
    subgraph "API Layer"
        H --> L[api.js - DELETE /admin/tasks/:task_id]
    end
    
    %% ===== Backend Layer =====
    subgraph "Backend Layer"
        L --> M[admin_routes.py - Route Handler]
        M --> N[TaskController.delete_task]
        N --> O[TaskService.delete_task]
        O --> P[TaskModel.get_task_by_task_id]
        P --> Q[TaskModel.delete_task]
    end
    
    %% ===== Database Layer =====
    subgraph "Database Layer"
        Q --> R[(Tasks Collection)]
        R --> S[Check Task Existence]
        S --> T[Delete Task Document]
        T --> U[(Actions Collection)]
        U --> V[Delete Action Records]
        V --> W[Remove Task References]
    end
    
    %% ===== Styling =====
    classDef frontend fill:#eef8ff,stroke:#5aa3ff,color:#113d7a,font-weight:bold;
    classDef api fill:#fff7e6,stroke:#ffa726,color:#7a4a11,font-weight:bold;
    classDef backend fill:#e8f5e9,stroke:#66bb6a,color:#1b5e20,font-weight:bold;
    classDef database fill:#fef7ff,stroke:#9333ea,stroke-width:2px,color:#581c87,font-weight:bold;
    classDef response fill:#f3e5f5,stroke:#ab47bc,color:#4a148c,font-weight:bold;

    class A,B,C,D,E,F,G,H,I,J,K frontend;
    class L api;
    class M,N,O,P,Q backend;
    class R,S,T,U,V,W database;
```

## Code Flow Details

### 1. Frontend Components Sequence

<details>
<summary><strong>TaskTable.jsx</strong> - Delete button trigger</summary>

```jsx
// Delete button in task table
<button
  onClick={() => setDeleteTask(task)}
  className="text-red-600 hover:text-red-900"
>
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
</button>
```
</details>

<details>
<summary><strong>DeleteConfirmModal.jsx</strong> - Confirmation dialog</summary>

```jsx
const DeleteConfirmModal = ({ isOpen, onClose, task, onTaskDeleted }) => {
  const [loading, setLoading] = useState(false);
  const { colors } = useTheme();

  const handleDelete = async () => {
    setLoading(true);
    
    try {
      await deleteTask(task.task_id);
      alert('Task deleted successfully');
      onTaskDeleted();
      onClose();
    } catch (error) {
      console.error('Error deleting task:', error);
      const errorMessage = error.response?.data?.error || 'Failed to delete task';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete Task">
      <div className="space-y-4">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                Are you sure you want to delete this task?
              </h3>
              <div className="mt-2 text-sm text-red-700">
                <p>
                  This action cannot be undone. The task "{task.title}" and all its associated data will be permanently removed.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-md p-4">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Task Details:</h4>
          <div className="text-sm text-gray-600 space-y-1">
            <p><strong>Title:</strong> {task.title}</p>
            <p><strong>Description:</strong> {task.description}</p>
            <p><strong>Assigned To:</strong> {task.assigned_to?.join(', ') || 'No one'}</p>
            <p><strong>Department:</strong> {task.department || 'No department'}</p>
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
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
          >
            {loading ? 'Deleting...' : 'Delete Task'}
          </button>
        </div>
      </div>
    </Modal>
  );
};
```
</details>

### 2. API Layer

<details>
<summary><strong>api.js</strong> - API service call</summary>

```jsx
export const deleteTask = (taskId) => API.delete(`/admin/tasks/${taskId}`);
```
</details>

### 3. Backend Route Handler

<details>
<summary><strong>admin_routes.py</strong> - Route registration</summary>

```python
admin_bp.route("/admin/tasks/<task_id>", methods=["DELETE"])(TaskController.delete_task)
```
</details>

### 4. Backend Controller

<details>
<summary><strong>TaskController.delete_task</strong> - Request handling and validation</summary>

```python
@staticmethod
@admin_required
def delete_task(payload, task_id):
    """Delete task from both tasks as well as action collection for that task_id"""
    if not task_id:
        return jsonify({"error": "Task ID is required"}), 400

    try:
        message = TaskService.delete_task(task_id)
        return jsonify({"message": message}), 200
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": f"Error deleting task: {str(e)}"}), 500
```
</details>

### 5. Backend Service

<details>
<summary><strong>TaskService.delete_task</strong> - Business logic and validation</summary>

```python
@staticmethod
def delete_task(task_id):
    task = TaskModel.get_task_by_task_id(task_id)
    if not task:
        raise ValueError("Task not found")

    result = TaskModel.delete_task(task_id)

    if not result["task_deleted"]:
        raise ValueError("Failed to delete task")

    return f"Task deleted successfully. {result['actions_deleted']} related actions also deleted."
```
</details>

### 6. Database Model

<details>
<summary><strong>TaskModel.get_task_by_task_id</strong> - Task existence check</summary>

```python
@staticmethod
def get_task_by_task_id(task_id):
    return db.tasks.find_one({"task_id": task_id})
```
</details>

<details>
<summary><strong>TaskModel.delete_task</strong> - Database deletion operations</summary>

```python
@staticmethod
def delete_task(task_id):        
    task_result = db.tasks.delete_one({"task_id": task_id})
    actions_result = db.actions.delete_many({"task_id": task_id})
    return {
        "task_deleted": task_result.deleted_count > 0,
        "actions_deleted": actions_result.deleted_count
    }
```
</details>

## Key Features

### Security & Permissions
- **Admin Only**: Only adminis and superadmins can delete tasks
- **Authentication Required**: Valid JWT token required for deletion
- **Department Access**: Admins can only delete tasks from their departments
- **Superadmin Access**: Superadmins can delete tasks from any department

### Data Cleanup
- **Task Deletion**: Removes task from tasks collection
- **Action Cleanup**: Deletes all action records for the task

### UI Updates
- **List Refresh**: Task lists automatically refresh after deletion




