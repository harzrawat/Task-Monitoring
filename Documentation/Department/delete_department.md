# Delete Department Feature Documentation

## Overview

The Delete Department feature allows superadmins to permanently remove a department and all associated data from the system. This includes deleting all department members and tasks associated with the department.

## Route Flow Diagram

```mermaid
flowchart TD
  subgraph Frontend
    A[Router: routes/index.jsx] --> B[DashboardSuperAdmin.jsx]
    B --> C[UserManagementTab.jsx]
    C --> D[DeleteDepartmentModal.jsx]
    D --> E[Form validation & confirmation]
    B --> H[useDashboardData.js]
  end

  subgraph APIs
    F1[DELETE /superadmin/departments/delete]:::delete
  end

  subgraph Backend
    G1[routes: superadmin_routes.py] --> H1[decorator: superadmin_required]
    H1 --> I1[controller: department_controller.py<br/>delete_department]
    I1 --> J1[model: department_member_model.py<br/>get_all_departments]
  end

  subgraph Data
    K1[(db.department_members)]
    K2[(db.tasks)]
  end

  %% Delete department flow
  E -- deleteDepartment() --> F1
  F1 --> G1
  G1 --> H1
  H1 --> I1
  I1 --> J1
  J1 --> K1
  I1 --> K1
  I1 --> K2
  D -- show success message --> B
  B -- refreshDepartmentData() --> H

  classDef delete fill:#ffe6e6,stroke:#ff6b6b,color:#7a1111;
```

## Code Flow Details

### 1. Frontend Trigger
<details>
<summary>Show Frontend Trigger Code</summary>

**File:** `frontend/src/components/dashboard/tabs/UserManagementTab.jsx`

```jsx
// Department Actions dropdown
<button
  onClick={handleDeleteDepartmentFromModal}
  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
>
  Delete Department
</button>

// Modal trigger
const handleDeleteDepartmentFromModal = () => {
  setShowDeleteModal(true);
  setShowDropdown(false);
};
```

</details>

### 2. Modal Component
<details>
<summary>Show Modal Component Code</summary>

**File:** `frontend/src/components/modals/DeleteDepartmentModal.jsx`

```jsx
const DeleteDepartmentModal = ({ isOpen, onClose, departmentName, onDepartmentDeleted, availableDepartments = [] }) => {
  const [selectedDepartment, setSelectedDepartment] = useState(departmentName || '');
  const [confirmationName, setConfirmationName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDeleteDepartment = async () => {
    // Validation checks
    if (!selectedDepartment) {
      setError('Please select a department to delete.');
      return;
    }

    if (!confirmationName.trim()) {
      setError('Please enter the department name to confirm deletion.');
      return;
    }

    if (confirmationName.trim().toLowerCase() !== selectedDepartment.toLowerCase()) {
      setError('Department name confirmation does not match. Please enter the exact department name.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await deleteDepartment(selectedDepartment, confirmationName.trim());
      if (response.data.success) {
        alert(response.data.message || 'Department deleted successfully!');
        if (onDepartmentDeleted) {
          onDepartmentDeleted();
        }
        handleClose();
        window.location.reload();
      } else {
        setError(response.data.error || 'Failed to delete department.');
      }
    } catch (error) {
      console.error('Error deleting department:', error);
      const errorMessage = error.response?.data?.error || 'An unexpected error occurred.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };
```

</details>

### 3. API Service Call
<details>
<summary>Show API Service Code</summary>

**File:** `frontend/src/services/api.js`

```javascript
export const deleteDepartment = (departmentName, confirmationName) => 
  API.delete('/superadmin/departments/delete', { 
    data: { 
      department_name: departmentName, 
      confirmation_name: confirmationName 
    } 
  });
```

</details>

### 4. Backend Route
<details>
<summary>Show Backend Route Code</summary>

**File:** `app/routes/superadmin_routes.py`

```python
superadmin_bp.route("/superadmin/departments/delete", methods=["DELETE"])(DepartmentController.delete_department)
```

</details>

### 5. Authentication Decorator
<details>
<summary>Show Authentication Decorator Code</summary>

**File:** `app/utils/auth_decorators.py`

```python
def superadmin_required(f):
    """Superadmin authentication decorator - requires valid token, active user, and superadmin role"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        payload, auth_error = AuthService.authenticate_request(request)
        if auth_error:
            return jsonify({"error": auth_error["error"]}), auth_error["status"]

        # Check if user is active
        active_error = AuthService.require_active_user(payload)
        if active_error:
            return jsonify({"error": active_error["error"]}), active_error["status"]

        try:
            user_email = payload['user']['email']
        except KeyError:
            return jsonify({"error": "Invalid token payload"}), 401
            
        # Check if user is superadmin (stored with department_name: null)
        if not DepartmentMemberModel.is_superadmin(user_email):
            return jsonify({"error": "Superadmin access required"}), 403

        return f(payload, *args, **kwargs)
    return decorated_function
```

</details>

### 6. Controller Logic
<details>
<summary>Show Controller Logic Code</summary>

**File:** `app/controllers/department_controller.py`

```python
@staticmethod
@superadmin_required
def delete_department(payload):
    """Superadmin deletes a department and all its members"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No data provided"}), 400

        department_name = data.get("department_name")
        confirmation_name = data.get("confirmation_name")

        if not department_name or not confirmation_name:
            return jsonify({"error": "department_name and confirmation_name are required"}), 400

        # Verify that the confirmation name matches exactly
        if department_name != confirmation_name:
            return jsonify({"error": "Department name confirmation does not match. Please enter the exact department name."}), 400

        # Check if department exists (case-insensitive)
        all_departments = DepartmentMemberModel.get_all_departments()
        actual_department_name = None
        
        for existing_dept in all_departments:
            if existing_dept.lower() == department_name.lower():
                actual_department_name = existing_dept
                break
        
        if not actual_department_name:
            return jsonify({"error": f"Department '{department_name}' not found"}), 404

        # Check if department exists
        department_members = list(db.department_members.find({"department_name": actual_department_name}))
        if not department_members:
            return jsonify({"error": f"Department '{actual_department_name}' not found"}), 404

        # Delete all tasks associated with this department
        tasks_result = db.tasks.delete_many({"department": actual_department_name})
        tasks_deleted = tasks_result.deleted_count

        # Delete all department members
        members_result = db.department_members.delete_many({"department_name": actual_department_name})
        members_deleted = members_result.deleted_count
        
        if members_deleted > 0:
            return jsonify({
                "success": True,
                "message": f"Department '{actual_department_name}' deleted successfully. Removed {members_deleted} members and {tasks_deleted} tasks."
            }), 200
        else:
            return jsonify({"error": "Failed to delete department"}), 500

    except Exception as e:
        return jsonify({"error": f"Error deleting department: {str(e)}"}), 500
```

</details>

## Database Operations

### Collections Affected

<details>
<summary>Show Database Operations</summary>

1. **tasks collection**
   - **Operation:** `delete_many({"department": actual_department_name})`
   - **Purpose:** Remove all tasks associated with the department

2. **department_members collection**
   - **Operation:** `delete_many({"department_name": actual_department_name})`
   - **Purpose:** Remove all members belonging to the department

</details>




