# Create Department Feature

## Overview
The Create Department feature allows superadmins to create new departments and assign users to them with specific roles.

<details>
  <summary><strong>Department Creation</strong></summary>

  Superadmins can create new departments with unique names and assign users with admin or user roles.

</details>

<details>
  <summary><strong>User Assignment</strong></summary>

  Multiple users can be assigned to a department during creation with as user role by default initially.

</details>

<details>
  <summary><strong>Role </strong></summary>

  By default every user is assigned as a user role while creating department.

</details>

## Route Flow Diagram

```mermaid
flowchart TD
  subgraph Frontend
    A[Router: routes/index.jsx] --> B[DashboardSuperAdmin.jsx]
    B --> C[DepartmentManagementModal.jsx]
    C --> D[Form validation & user selection]
    B --> H[useDashboardData.js]
  end

  subgraph APIs
    E1[POST /admin/departments/create-and-assign]:::post
  end

  subgraph Backend
    F1[routes: department_routes.py] --> G1[controller: department_controller.py<br/>create_and_assign_department]
    G1 --> H1[service: department_service.py<br/>create_department_and_add_members]
    H1 --> I1[model: department_member_model.py<br/>add_member]
  end

  subgraph Data
    J1[(db.department_members)]
    J2[(db.users)]
  end

  %% Create department flow
  D -- createDepartmentAndAssignUsers() --> E1
  E1 --> F1
  F1 --> G1
  G1 --> H1
  H1 --> I1
  I1 --> J1
  H1 --> J2
  C -- show success message --> B
  B -- refreshDepartmentData() --> H

  classDef post fill:#fff7e6,stroke:#ffa726,color:#7a4a11;
```

## Notification System

<details>
  <summary><strong>Department Creation Notifications</strong></summary>

**Current Status: No notifications are sent when departments are created.**

When a department is created and users are added to it, the system currently does not send any notifications to the affected users. Users will only discover their new department membership when they log into the system and see their department information in their profile or dashboard.

### Notification Types (Not Implemented)
- `department_created` - For users added to the department
- `department_created_admin` - For admin oversight notifications

### Proposed Notification Content
- **Title**: "Added to New Department"
- **Message**: "You have been added to the '{department_name}' department by {admin_name}."
- **Data**: Include department name, admin who created it, creation timestamp

### Notification Channels (When Implemented)
- **WebSocket Notifications**: Real-time updates to connected users
- **Web Push Notifications**: Browser pop-up notifications for offline users
- **In-App Notifications**: Persistent notification history

</details>

## Code Flow Details

<details>
  <summary><strong>Frontend Department Creation</strong></summary>

### Department Management Modal
**File:** `frontend/src/components/modals/DepartmentManagementModal.jsx`

```jsx
const DepartmentManagementModal = ({ isOpen, onClose, onDepartmentCreated, refreshDepartmentData, allUsers = [] }) => {
  const [departmentName, setDepartmentName] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleCreateDepartment = async () => {
    if (!departmentName.trim()) {
      alert('Please enter a department name.');
      return;
    }
    setLoading(true);
    try {
      const response = await createDepartmentAndAssignUsers(departmentName.trim(), selectedUsers);
      if (response.data.success) {
        alert(response.data.message || 'Department created and users assigned successfully!');
        if (onDepartmentCreated) {
          onDepartmentCreated();
        }
        if (refreshDepartmentData) {
          refreshDepartmentData();
        }
        handleClose();
        // Refresh the page to ensure all data is updated
        window.location.reload();
      } else {
        alert(response.data.error || 'Failed to create department.');
      }
    } catch (error) {
      console.error('Error creating department:', error);
      const errorMessage = error.response?.data?.error || 'An unexpected error occurred.';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setDepartmentName('');
    setSelectedUsers([]);
    setSearchTerm('');
    setIsDropdownOpen(false);
    setLoading(false);
    onClose();
  };

  const handleUserToggle = (userEmail) => {
    const newSelection = selectedUsers.includes(userEmail)
      ? selectedUsers.filter(email => email !== userEmail)
      : [...selectedUsers, userEmail];
    setSelectedUsers(newSelection);
  };

  const handleRemoveUser = (userEmail) => {
    const newSelection = selectedUsers.filter(email => email !== userEmail);
    setSelectedUsers(newSelection);
  };

  const filteredUsers = allUsers.filter(user =>
    (user.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (user.email?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create Department">
      <div className="space-y-6">
        {/* Department Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Department Name *
          </label>
          <input
            type="text"
            value={departmentName}
            onChange={(e) => setDepartmentName(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            placeholder="Enter department name"
            required
          />
        </div>

        {/* User Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Assign Users
          </label>
          
          {/* Search and Add Users */}
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => setIsDropdownOpen(true)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              placeholder="Search users to add..."
            />
            
            {isDropdownOpen && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                {filteredUsers.map((user) => (
                  <div
                    key={user.email}
                    onClick={() => handleUserToggle(user.email)}
                    className={`px-4 py-2 cursor-pointer hover:bg-gray-100 ${
                      selectedUsers.includes(user.email) ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{user.name}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                      {selectedUsers.includes(user.email) && (
                        <svg className="h-5 w-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Selected Users */}
          {selectedUsers.length > 0 && (
            <div className="mt-3">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Selected Users:</h4>
              <div className="space-y-2">
                {selectedUsers.map((userEmail) => {
                  const user = allUsers.find(u => u.email === userEmail);
                  return (
                    <div key={userEmail} className="flex items-center justify-between bg-gray-50 p-2 rounded-md">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{user?.name || userEmail}</div>
                        <div className="text-sm text-gray-500">{userEmail}</div>
                      </div>
                      <button
                        onClick={() => handleRemoveUser(userEmail)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleCreateDepartment}
            disabled={loading || !departmentName.trim()}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Department'}
          </button>
        </div>
      </div>
    </Modal>
  );
};
```

</details>

<details>
  <summary><strong>API Service Call</strong></summary>

### API Service Function
**File:** `frontend/src/services/api.js`

```jsx
export const createDepartmentAndAssignUsers = (departmentName, userEmails) => 
  API.post('/admin/departments/create-and-assign', {
    department_name: departmentName,
    user_emails: userEmails
  });
```

</details>

<details>
  <summary><strong>Backend Route Handler</strong></summary>

### Route Definition
**File:** `app/routes/department_routes.py`

```python
department_bp.route("/admin/departments/create-and-assign", methods=["POST"])(DepartmentController.create_and_assign_department)
```

</details>

<details>
  <summary><strong>Department Controller</strong></summary>

### Department Controller Method
**File:** `app/controllers/department_controller.py`

```python
@staticmethod
@admin_required
def create_and_assign_department(payload):
    """Superadmin creates a department and assigns users to it"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No data provided"}), 400

        department_name = data.get("department_name")
        user_emails = data.get("user_emails")

        if not department_name or not isinstance(user_emails, list):
            return jsonify({"error": "department_name and a list of user_emails are required"}), 400

        admin_email = payload["user"]["email"]

        result = DepartmentService.create_department_and_add_members(
            admin_email, department_name, user_emails
        )

        if result.get("success"):
            return jsonify(result), 200
        else:
            return jsonify(result), 400

    except Exception as e:
        return jsonify({"error": f"Error creating department and assigning users: {str(e)}"}), 500
```

</details>

<details>
  <summary><strong>🔧 Department Service</strong></summary>

### Department Service Method
**File:** `app/services/department_service.py`

```python
@staticmethod
def create_department_and_add_members(admin_email, department_name, user_emails):
    """
    Creates a new department and adds a list of users.
    Only superadmins can perform this action.
    """
    try:
        # For this action, only a superadmin can perform it.
        if not DepartmentMemberModel.is_superadmin(admin_email):
             return {
                "success": False,
                "error": "Only superadmins can create new departments and assign users."
            }

        # Check if department already exists (case-insensitive)
        all_departments = DepartmentMemberModel.get_all_departments()
        department_exists = any(
            existing_dept.lower() == department_name.lower() 
            for existing_dept in all_departments
        )
        if department_exists:
            return {
                "success": False,
                "error": f"Department '{department_name}' already exists (case-insensitive check). Please use a different name."
            }

        # Add the selected users to the department
        added_users = []
        skipped_users = []
        for user_email in user_emails:
            user = UserModel.get_user_by_email(user_email)
            if not user:
                skipped_users.append({"email": user_email, "reason": "User not found"})
                continue
            
            if DepartmentMemberModel.get_member(user_email, department_name):
                skipped_users.append({"email": user_email, "reason": "User already in department"})
                continue

            DepartmentMemberModel.add_member(user_email, department_name, "user")
            added_users.append(user_email)

        return {
            "success": True,
            "message": f"Successfully created/updated department '{department_name}'.",
            "details": {
                "added_users": added_users,
                "skipped_users": skipped_users
            }
        }
    except Exception as e:
        return {
            "success": False,
            "error": f"An error occurred: {str(e)}"
        }
```

</details>

<details>
  <summary><strong>🗄️ Department Member Model</strong></summary>

### Department Member Model Methods
**File:** `app/models/department_member_model.py`

```python
@staticmethod
def add_member(email, department_name, role):
    """Adds a new member to a department with a specific role."""
    member = {
        "email": email,
        "department_name": department_name,
        "role": role
    }
    return db.department_members.insert_one(member)

@staticmethod
def get_member(email, department_name):
    """Retrieves a member's role in a specific department."""
    return db.department_members.find_one({"email": email, "department_name": department_name})

@staticmethod
def get_all_departments():
    """Get all unique department names"""
    return db.department_members.distinct("department_name", {"department_name": {"$ne": None}})

@staticmethod
def is_superadmin(email):
    superadmin_record = db.department_members.find_one({
        "email": email, 
        "role": "superadmin", 
        "department_name": None
    })
    return superadmin_record is not None
```

</details>









