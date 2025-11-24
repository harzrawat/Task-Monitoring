# User Management Documentation

## Overview
The User Management feature enables admins to view all users, see and change department-specific roles, and manage account status (activate/suspend).

Key capabilities:
- View users with current-department role context
- Change a user’s role in the selected department (user, admin, remove from dept)
- Activate or suspend user accounts

## Code Flow Diagram

```mermaid
flowchart TD
  subgraph Frontend
    A[Router: routes/index.jsx] --> B[DashboardAdmin.jsx]
    B --> C[UserManagementTab.jsx]
    C --> D[UserManagementTable.jsx]
    B --> H[useDashboardData.js]
  end

  subgraph APIs
    E1[GET /departments/users/with-roles?department=...]:::get
    E2[POST /admin/users/update-flag]:::post
    E3[POST /admin/users/update-role]:::post
  end

  subgraph Backend
    F1[routes: department_routes.py] --> G1[controller: department_controller.py<br/>get_users_with_department_roles]
    F2[routes: admin_routes.py] --> G2[controller: admin_controller.py<br/>update_user_flag]
    F2 --> G3[controller: admin_controller.py<br/>update_user_department_role]
    G2 --> H2[service: user_service.py<br/>update_user_flag]
  end

  subgraph Data
    I1[(db.users)]
    I2[(db.department_members)]
  end

  %% View users flow
  H -- getUsersWithDepartmentRoles() --> E1
  E1 --> F1
  F1 --> G1
  G1 --> I1
  G1 --> I2
  D -- render current_department_role --> C

  %% Update flag flow
  D -- onUserUpdate(email, action) --> E2
  E2 --> F2
  F2 --> G2
  G2 --> H2
  H2 --> I1

  %% Update dept role flow
  D -- onUserRoleChange(user, dept, role) --> E3
  E3 --> F2
  F2 --> G3
  G3 --> I2

  classDef get fill:#eef8ff,stroke:#5aa3ff,color:#113d7a;
  classDef post fill:#fff7e6,stroke:#ffa726,color:#7a4a11;
```

## Frontend Implementation

- The app routes by role. Admins land on the Admin Dashboard which contains a Users tab.

File: `frontend/src/routes/index.jsx`

<details>
<summary>Show/Hide Updated Routing Code</summary>

```jsx
import React, { useContext } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Login from '../pages/Login';
import DashboardAdmin from '../pages/DashboardAdmin';
import DashboardSuperAdmin from '../pages/DashboardSuperAdmin';
import DashboardUser from '../pages/DashboardUser';

const Router = () => {
  const { user, currentRole } = useContext(AuthContext);

  if (!user) {
    return <Login />;
  }

  if (user.flag !== "active") {
    localStorage.removeItem('token');
    return <Login />;
  }

  const userRole = currentRole;

  return (
    <Routes>
      {userRole === 'superadmin' && <Route path="/*" element={<DashboardSuperAdmin />} />}
      {userRole === 'admin' && <Route path="/*" element={<DashboardAdmin />} />}
      {userRole === 'user' && <Route path="/*" element={<DashboardUser />} />}
    </Routes>
  );
};

export default Router;
```

</details>

File: `frontend/src/pages/DashboardAdmin.jsx`

<details>
<summary>Show/Hide Users Tab Wiring</summary>

```jsx
// ... existing code ...
{activeTab === 'users' && (
  <UserManagementTab
    loadingUsers={loadingUsers}
    allUsers={allUsers}
    onUserUpdate={handleUserUpdate}
    currentUserEmail={user.email}
    currentDepartment={currentDepartment}
    onUserRoleChange={handleUserRoleChange}
    showCreateDepartmentButton={false}
  />
)}
// ... existing code ...
```

</details>

## Data Loading and State

- Users for management are loaded via a dedicated dashboard data hook and enhanced with current-department roles.

File: `frontend/src/hooks/dashboard/useDashboardData.js`

<details>
<summary>Show/Hide Users Loader Hook</summary>

```jsx
const loadAllUsers = async () => {
  setLoadingUsers(true);
  try {
    const departmentParam = currentDepartment || undefined;
    const res = await getUsersWithDepartmentRoles(departmentParam);
    setAllUsers(res.data || res);
  } catch (error) {
    console.error('Error loading users:', error);
  } finally {
    setLoadingUsers(false);
  }
};
```

</details>

File: `frontend/src/services/api.js`

<details>
<summary>Show/Hide API Client Snippet</summary>

```jsx
// Department management endpoints
export const createDepartmentAndAssignUsers = (departmentName, userEmails) =>
  API.post('/admin/departments/create-and-assign', { department_name: departmentName, user_emails: userEmails });
export const deleteDepartment = (departmentName, confirmationName) =>
  API.delete('/superadmin/departments/delete', { data: { department_name: departmentName, confirmation_name: confirmationName } });

// SuperAdmin endpoints
export const getUserDepartmentsForManagement = () => API.get('/superadmin/departments');
export const getSuperAdminStats = () => API.get('/superadmin/stats');
export const getUsersWithDepartmentRoles = (department) =>
  API.get(`/departments/users/with-roles${department ? `?department=${encodeURIComponent(department)}` : ''}`);
export const updateUserDepartmentRole = (data) => API.post('/admin/users/update-role', data);
```

</details>

File: `app/routes/department_routes.py`

<details>
<summary>Show/Hide Department Routes</summary>

```python
from flask import Blueprint
from app.controllers.department_controller import DepartmentController

department_bp = Blueprint("department", __name__)

department_bp.route("/admin/departments/create-and-assign", methods=["POST"])(DepartmentController.create_and_assign_department)
department_bp.route("/admin/departments/remove-user", methods=["POST"])(DepartmentController.remove_user_from_department)

department_bp.route("/departments/users", methods=["GET"])(DepartmentController.get_users_by_department)
department_bp.route("/departments/users/with-roles", methods=["GET"])(DepartmentController.get_users_with_department_roles)
```

</details>

File: `app/controllers/department_controller.py`

<details>
<summary>Show/Hide Users With Roles Controller</summary>

```python
@staticmethod
@admin_required
def get_users_with_department_roles(payload):
    try:
        current_department = request.args.get('department')
        # get superadmins, exclude from list
        # map users to role for current dept (or 'none')
        enhanced_users = [
            {**user, "current_department_role": dept_roles.get(user["email"], "none")}
            for user in all_users
        ]
        return jsonify(enhanced_users), 200
    except Exception as e:
        return jsonify({"msg": f"Error fetching users with roles: {str(e)}"}), 500
```

</details>

## UI: Users Table

- Clean table with name, email, current-department role selector, status badge, and actions.
- Role selector is disabled until a department is selected; the UI shows a yellow info banner when no department is selected.

File: `frontend/src/components/users/UserManagementTable.jsx`

<details>
<summary>Show/Hide Users Table Component</summary>

```jsx
if (users.length === 0) {
  return (
    <div className={`${colors.bg.secondary} rounded-lg p-8 text-center`}>
      {/* empty state */}
      <h3 className={`text-lg font-medium ${colors.text.primary} mb-2`}>
        No Users Found
      </h3>
      <p className={colors.text.secondary}>
        No users with role 'user' found in the system.
      </p>
    </div>
  );
}

return (
  <div className={`${colors.bg.secondary} rounded-lg shadow overflow-hidden`}>
    {!currentDepartment && (
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">{/* warn */}</div>
    )}
    <div className="hidden lg:block overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className={colors.bg.tertiary}>/* columns: User, Email, Role, Status, Actions */</thead>
        <tbody className={`${colors.bg.secondary} divide-y ${colors.border.primary}`}>
          {users.filter(user => user.email !== currentUserEmail).map((user) => (
            <tr key={user.email}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>
                <select
                  value={getRoleForCurrentDepartment(user)}
                  onChange={(e) => handleRoleChange(user.email, currentDepartment, e.target.value)}
                  disabled={updatingRoles[`${user.email}-${currentDepartment}`] || !currentDepartment}
                >
                  <option value="none">Remove from dept</option>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </td>
              <td>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getFlagColor(user.flag)}`}>
                  {user.flag}
                </span>
              </td>
              <td>
                <div className="flex flex-wrap gap-2">
                  {user.flag !== 'active' && (
                    <button onClick={() => handleUserAction(user.email, 'active')}>Activate</button>
                  )}
                  {user.flag !== 'suspend' && (
                    <button onClick={() => handleUserAction(user.email, 'suspend')}>Suspend</button>
                  )}
                  <button disabled className="cursor-not-allowed">Delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {/* Mobile cards mirror the same actions */}
  </div>
);
```

</details>

File: `frontend/src/components/dashboard/tabs/UserManagementTab.jsx`

<details>
<summary>Show/Hide Users Tab Component</summary>

```jsx
return (
  <div>
    <div className={`${showCreateDepartmentButton ? 'flex justify-between items-center' : ''} mb-6`}>
      <h2 className={`text-xl font-bold ${colors.text.primary}`}>User Management</h2>
      <p className={`text-sm mt-1 ${colors.text.secondary}`}>Manage all users </p>
    </div>

    {loadingUsers ? (
      <LoadingSpinner size="md" message="Loading users..." showMessage={true} />
    ) : (
      <UserManagementTable
        users={allUsers}
        onUserUpdate={onUserUpdate}
        currentUserEmail={currentUserEmail}
        currentDepartment={currentDepartment}
        onUserRoleChange={onUserRoleChange}
      />
    )}
  </div>
);
```

</details>

## Sub-features (Atomic)

### 1) View users with current-department roles

- Lists all users except superadmins, with `current_department_role` computed server-side for the selected department.

<details>
<summary>Backend source</summary>

File: `app/controllers/department_controller.py`

```python
memberships = db.department_members.find(
  {"department_name": current_department},
  {"_id": 0, "email": 1, "role": 1}
)
dept_roles = {m["email"]: m["role"] for m in memberships}

enhanced_users = [
  {**user, "current_department_role": dept_roles.get(user["email"], "none")}
  for user in all_users
]
return jsonify(enhanced_users), 200
```

</details>

<details>
<summary>Frontend consumption</summary>

File: `frontend/src/hooks/dashboard/useDashboardData.js`

```js
const res = await getUsersWithDepartmentRoles(departmentParam);
setAllUsers(res.data || res);
```

</details>

### 2) Activate or suspend a user

- Admin can change `flag` to active or suspend. Delete is intentionally disabled in UI to prevent accidental data loss.

<details>
<summary>Frontend handler and API</summary>

File: `frontend/src/hooks/dashboard/useUserManagement.js`

```js
export const useUserManagement = (loadAllUsers, loadSuperAdminDepartments) => {
  const handleUserUpdate = async (email, action) => {
    await updateUserFlag(email, action);
    loadAllUsers();
  };
  // ...
};
```

File: `frontend/src/services/api.js`

```js
export const getAllUsersForManagement = () => API.get('/admin/users/all');
export const updateUserFlag = (email, action) => API.post('/admin/users/update-flag', { email, action });
```

</details>

<details>
<summary>Backend route and controller</summary>

File: `app/routes/admin_routes.py`

```python
admin_bp.route("/admin/users/all", methods=["GET"])(AdminController.get_all_users)
admin_bp.route("/admin/users/update-flag", methods=["POST"])(AdminController.update_user_flag)
admin_bp.route("/admin/users/update-role", methods=["POST"])(AdminController.update_user_department_role)
```

File: `app/controllers/admin_controller.py`

```python
@staticmethod
@admin_required
def update_user_flag(payload):
    data = request.json
    if not data or "email" not in data or "action" not in data:
        return jsonify({"msg": "email and action are required"}), 400
    admin_email = payload["user"]["email"]
    message = UserService.update_user_flag(data["email"], data["action"], admin_email)
    return jsonify({"message": message}), 200
```

File: `app/services/user_service.py`

```python
@staticmethod
def update_user_flag(email, action, admin_email=None):
    if action not in ["active", "suspend", "delete"]:
        raise ValueError("Invalid action. Must be 'active', 'suspend', or 'delete'")
    if action == "delete":
        result = UserModel.delete_user(email)
        if result.deleted_count == 0:
            raise ValueError("User not found")
        return "User deleted successfully"
    else:
        result = UserModel.update_user_flag(email, action)
        if result.modified_count == 0:
            raise ValueError("User not found")
        if action == "active" and admin_email:
            existing_roles = DepartmentMemberModel.get_user_roles(email)
            if not existing_roles:
                admin_roles = DepartmentMemberModel.get_user_roles(admin_email)
                if admin_roles:
                    admin_department = admin_roles[0]['department_name']
                    DepartmentMemberModel.add_member(email, admin_department, "user")
        return f"User flag updated to {action}"
```

</details>

API contract (activate/suspend):

```http
POST /admin/users/update-flag
Content-Type: application/json

{ "email": "user@example.com", "action": "active" | "suspend" }

200 { "message": "User flag updated to active" }
400/404/500 with { "msg": string }
```

### 3) Change a user’s role in the selected department

- Admin sets role per department: user, admin, or remove from dept (none).
- Validation ensures only admins for that department or superadmins can change roles; superadmins cannot be modified.

<details>
<summary>Frontend handler and API</summary>

File: `frontend/src/hooks/dashboard/useUserManagement.js`

```js
const handleUserRoleChange = async (userEmail, department, newRole) => {
  await updateUserDepartmentRole({ user_email: userEmail, department, new_role: newRole });
  alert(`Successfully updated ${userEmail}'s role to ${newRole} in ${department}`);
  loadAllUsers();
  if (loadSuperAdminDepartments) loadSuperAdminDepartments();
};
```

File: `frontend/src/services/api.js`

```js
export const getSuperAdminStats = () => API.get('/superadmin/stats');
export const getUsersWithDepartmentRoles = (department) => API.get(`/departments/users/with-roles${department ? `?department=${encodeURIComponent(department)}` : ''}`);
export const updateUserDepartmentRole = (data) => API.post('/admin/users/update-role', data);
```

</details>

<details>
<summary>Backend route and controller</summary>

File: `app/routes/admin_routes.py`

```python
admin_bp.route("/admin/users/all", methods=["GET"])(AdminController.get_all_users)
admin_bp.route("/admin/users/update-flag", methods=["POST"])(AdminController.update_user_flag)
admin_bp.route("/admin/users/update-role", methods=["POST"])(AdminController.update_user_department_role)
```

File: `app/controllers/admin_controller.py`

```python
@staticmethod
@admin_required
def update_user_department_role(payload):
    data = request.json
    if not data or "user_email" not in data or "department" not in data or "new_role" not in data:
        return jsonify({"msg": "user_email, department, and new_role are required"}), 400
    user_email = data["user_email"]
    department = data["department"]
    new_role = data["new_role"]
    admin_email = payload["user"]["email"]
    if new_role not in ["user", "admin", "none"]:
        return jsonify({"msg": "Invalid role. Admins can only assign 'user', 'admin', or 'none' roles"}), 400
    # permission check: admin of dept or superadmin
    # prevent modifying superadmin accounts
    # remove or upsert role membership
    # ...
```

</details>

API contract (update role):

```http
POST /admin/users/update-role
Content-Type: application/json

{ "user_email": "user@example.com", "department": "Trading", "new_role": "user" | "admin" | "none" }

200 { "message": "User user@example.com role updated to admin in Trading" }
403/404/500 with { "msg": string }
```

<details>
<summary>UI state snippets</summary>

File: `frontend/src/components/users/UserManagementTable.jsx`

```jsx
<select
  value={getRoleForCurrentDepartment(user)}
  onChange={(e) => handleRoleChange(user.email, currentDepartment, e.target.value)}
  disabled={updatingRoles[`${user.email}-${currentDepartment}`] || !currentDepartment}
  className={`text-xs border rounded px-1 py-0.5 bg-white border-gray-300 ${!currentDepartment ? 'opacity-50 cursor-not-allowed' : ''}`}
>
  <option value="none">Remove from dept</option>
  <option value="user">User</option>
  <option value="admin">Admin</option>
</select>
```

```jsx
<span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getFlagColor(user.flag)}`}>
  {user.flag}
</span>
```

```jsx
{user.flag !== 'active' && (
  <button onClick={() => handleUserAction(user.email, 'active')} disabled={updatingUsers[user.email]}>
    {updatingUsers[user.email] ? 'Updating...' : 'Activate'}
  </button>
)}
{user.flag !== 'suspend' && (
  <button onClick={() => handleUserAction(user.email, 'suspend')} disabled={updatingUsers[user.email]}>
    {updatingUsers[user.email] ? 'Updating...' : 'Suspend'}
  </button>
)}
```

</details>

## Security and Access Control

- All endpoints require an active user; admin-only paths require admin or superadmin.

<details>
<summary>Auth decorators</summary>

File: `app/utils/auth_decorators.py`

```python
def admin_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        payload, auth_error = AuthService.authenticate_request(request)
        if auth_error: return jsonify({"error": auth_error["error"]}), auth_error["status"]
        active_error = AuthService.require_active_user(payload)
        if active_error: return jsonify({"error": active_error["error"]}), active_error["status"]
        user_email = payload['user']['email']
        if DepartmentMemberModel.is_superadmin(user_email):
            return f(payload, *args, **kwargs)
        user_roles = DepartmentMemberModel.get_user_roles(user_email)
        is_admin = any(role.get('role') == 'admin' for role in user_roles)
        if not is_admin:
            return jsonify({"error": "Admin access required"}), 403
        return f(payload, *args, **kwargs)
    return decorated_function
```

</details>

## API Reference (Quick)

```jsx
GET  /departments/users/with-roles?department={name}       → list users with current_department_role
POST /admin/users/update-flag                               → { email, action: active|suspend }
POST /admin/users/update-role                               → { user_email, department, new_role: user|admin|none }
```


