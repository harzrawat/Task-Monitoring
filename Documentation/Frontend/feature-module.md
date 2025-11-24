# Task Exchange Management System - Frontend Feature-Module Documentation

<style>
details {
  margin: 8px 0;
  padding: 0;
}

details > summary {
  cursor: pointer;
  padding: 8px 12px;
  background: black;
  border-radius: 6px;
  font-weight: 600;
  transition: background-color 0.2s;
}

details > summary:hover {
  background: grey;
}

details[open] > summary:hover {
  background: grey;
}

details[open] > summary {
  background: black;
  border-color: #c3e6cb;
}

/* Level 1 - Main sections */
details {
  padding-left: 0;
}

/* Level 2 - Subsections */
details details {
  margin-left: 20px;
  padding-left: 0;
}

details details > summary {
  background: black;
  font-size: 0.95em;
}

/* Level 3 - Sub-subsections */
details details details {
  margin-left: 20px;
  padding-left: 0;
}

details details details > summary {
  background: black;
  font-size: 0.9em;
  font-weight: 500;
}

/* Level 4 - Deep nested sections */
details details details details {
  margin-left: 20px;
  padding-left: 0;
}

details details details details > summary {
  background: black;
  font-size: 0.85em;
  font-weight: 500;
}


/* Content styling */
details > div, details > p, details > ul, details > pre {
  padding: 12px 16px;
  margin: 0;
  background: black;
  border-top: none;
  border-radius: 0 0 4px 4px;
}

/* Code blocks */
details pre {
  background: black !important;
  border: 1px solid #e9ecef !important;
  border-radius: 4px;
  padding: 12px;
  overflow-x: auto;
}
</style>

## Table of Contents



1. [Project Overview](#project-overview)
2. [Architecture Overview](#architecture-overview)
3. [Feature Modules](#feature-modules)
4. [State Management](#state-management)
5. [API Integration](#api-integration)
6. [Component Hierarchy](#component-hierarchy)
7. [Routing Structure](#routing-structure)
8. [Real-time Features](#real-time-features)
9. [Development Setup](#development-setup)


---

## Project Overview

<details>
<summary><strong>Details</strong></summary>
<div>

The Task Exchange Management System is a React-based frontend application that provides comprehensive task management capabilities for different user roles (SuperAdmin, Admin, User). The system supports real-time updates, push notifications, and multi-department management.

<details>
<summary><strong>Tech Stack</strong></summary>
<div>

- **Framework**: React 19.1.0 with Vite
- **Styling**: Tailwind CSS 4.1.7
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Real-time**: Socket.IO Client
- **Routing**: React Router DOM 7.6.1
- **Authentication**: Google OAuth with JWT

</div>
</details>

</div>
</details>

---

## Architecture Overview

<details>
<summary><strong>Details</strong></summary>
<div>

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   ├── pages/              # Main application pages
│   ├── context/            # React Context providers
│   ├── hooks/              # Custom React hooks
│   ├── services/           # API and external services
│   ├── utils/              # Utility functions
│   ├── routes/             # Routing configuration
│   ├── config/             # Configuration files
│   └── styles/             # Global styles
```

</div>
</details>

---

## Feature Modules

<details>
<summary><strong>Details</strong></summary>

<details>
<summary><strong>1. Authentication Module</strong></summary>
<div>

**Purpose**: Handles user authentication, authorization, and role-based access control.

<details>
<summary><strong>Components</strong></summary>
<div>

- `Login.jsx` - Google OAuth login page
- `AuthContext.jsx` - Authentication state management

</div>
</details>

<details>
<summary><strong>API Endpoints</strong></summary>
<div>

- `GET /login/google` - Google OAuth redirect
- `POST /auth/logout` - User logout
- `GET /user/profile` - Get user profile
- `GET /user/data` - Get user data

</div>
</details>

<details>
<summary><strong>State Management</strong></summary>
<div>

```javascript
// AuthContext State
{
  user: User | null,
  currentDepartment: string | null,
  currentRole: 'superadmin' | 'admin' | 'user' | null,
  departmentRoles: Array<DepartmentRole>
}
```

</div>
</details>

<details>
<summary><strong>Key Features</strong></summary>
<div>

- Google OAuth integration
- Multi-department role management
- Automatic token refresh
- Role-based routing
- Department switching for SuperAdmins

</div>
</details>

</div>
</details>

<details>
<summary><strong>2. Dashboard Module</strong></summary>

**Purpose**: Main application interface with role-specific dashboards.

<details>
<summary><strong>Components</strong></summary>

- `DashboardSuperAdmin.jsx` - SuperAdmin dashboard
- `DashboardAdmin.jsx` - Admin dashboard  
- `DashboardUser.jsx` - User dashboard
- `DashboardLayout.jsx` - Common dashboard layout
- `DashboardHeader.jsx` - Dashboard header with navigation
- `DashboardTabs.jsx` - Tab navigation component

</details>

<details>
<summary><strong>Features by Role</strong></summary>

<details>
<summary><strong>SuperAdmin Dashboard</strong></summary>

- **Tabs**: Tasks, Create Task, Temporary Tasks, Historical Tasks, User Management, Unavailable Users, Department Management
- **Capabilities**: Full system access, department creation/deletion, user role management

</details>

<details>
<summary><strong>Admin Dashboard</strong></summary>

- **Tabs**: Tasks, Create Task, Temporary Tasks, Historical Tasks, User Management, Unavailable Users
- **Capabilities**: Department-specific task and user management

</details>

<details>
<summary><strong>User Dashboard</strong></summary>

- **Tabs**: Your Tasks, Temporary Tasks
- **Capabilities**: View assigned tasks, update task status, manage temporary assignments

</details>

</details>

</details>

<details>
<summary><strong>3. Task Management Module</strong></summary>

**Purpose**: Core task creation, assignment, and management functionality.

<details>
<summary><strong>Components</strong></summary>

- `TaskTable.jsx` - Main task display table
- `TaskCard.jsx` - Individual task card component
- `TaskFilters.jsx` - Task filtering interface
- `CreateTaskTab.jsx` - Task creation form
- `EditTaskModal.jsx` - Task editing modal
- `AssignTaskModal.jsx` - Task assignment modal
- `BulkAssignTasksModal.jsx` - Bulk task assignment
- `DeleteConfirmModal.jsx` - Task deletion confirmation

</details>

<details>
<summary><strong>API Endpoints</strong></summary>

- `POST /admin/tasks/create` - Create new task
- `GET /admin/tasks` - Get all tasks (admin)
- `GET /user/tasks` - Get user tasks
- `PUT /admin/tasks/{id}` - Update task
- `DELETE /admin/tasks/{id}` - Delete task
- `POST /admin/tasks/update-status` - Update task status
- `POST /user/tasks/update-status` - User update task status
- `POST /admin/tasks/comment` - Add task comment
- `POST /user/tasks/comment` - User add comment

</details>

<details>
<summary><strong>State Management</strong></summary>

```javascript
// Task-related state
{
  tasks: Array<Task>,
  taskFilters: {
    status: string,
    exchange: string,
    user: string
  },
  selectedDate: Date,
  loadingTasks: boolean
}
```

</details>

<details>
<summary><strong>Key Features</strong></summary>

- Task creation with scheduling
- Real-time status updates
- Task filtering and search
- Bulk operations
- Task comments and history
- Exchange-based task organization

</details>

</details>

<details>
<summary><strong>4. Temporary Task Module</strong></summary>

**Purpose**: Handles temporary task assignments and management.

<details>
<summary><strong>Components</strong></summary>

- `TemporaryTasksTab.jsx` - Temporary tasks overview
- `TemporaryTasksTable.jsx` - Temporary tasks table
- `ScheduledTasksTable.jsx` - Scheduled tasks display
- `EditAssignmentModal.jsx` - Edit temporary assignment

</details>

<details>
<summary><strong>API Endpoints</strong></summary>

- `GET /admin/temporary-tasks` - Get all temporary tasks
- `GET /user/temporary-tasks/my-tasks` - Get user's temporary tasks
- `POST /user/tasks/assign-temporarily` - Assign task temporarily
- `POST /user/temporary-tasks/update-status` - Update temporary task status
- `PUT /user/temporary-tasks/update-assignment` - Update assignment
- `DELETE /user/temporary-tasks/delete-assignment` - Delete assignment

</details>

<details>
<summary><strong>Key Features</strong></summary>

- Temporary task assignment
- Assignment scheduling
- Status tracking
- Assignment modification
- Department-specific filtering

</details>

</details>

<details>
<summary><strong>5. User Management Module</strong></summary>

**Purpose**: Manages users, roles, and department assignments.

<details>
<summary><strong>Components</strong></summary>

- `UserManagementTab.jsx` - User management interface
- `UserManagementTable.jsx` - User table display
- `UserMultiSelect.jsx` - Multi-user selection component
- `MarkUnavailableModal.jsx` - Mark user unavailable

</details>

<details>
<summary><strong>API Endpoints</strong></summary>

- `GET /admin/users/all` - Get all users (admin)
- `GET /superadmin/departments` - Get departments (superadmin)
- `POST /admin/users/update-flag` - Update user status
- `POST /user/mark-unavailable` - Mark user unavailable
- `GET /admin/unavailable-users` - Get unavailable users
- `POST /admin/users/update-role` - Update user role

</details>

<details>
<summary><strong>Key Features</strong></summary>

- User status management (active/suspended)
- Role assignment and updates
- Department assignment
- Unavailability management
- User filtering and search

</details>

</details>

<details>
<summary><strong>6. Department Management Module</strong></summary>

**Purpose**: Handles department creation, deletion, and user assignment (SuperAdmin only).

<details>
<summary><strong>Components</strong></summary>

- `DepartmentManagementModal.jsx` - Department management interface
- `DeleteDepartmentModal.jsx` - Department deletion confirmation
- `DepartmentSelect.jsx` - Department selection component

</details>

<details>
<summary><strong>API Endpoints</strong></summary>

- `POST /admin/departments/create-and-assign` - Create department and assign users
- `DELETE /superadmin/departments/delete` - Delete department
- `GET /departments/users/with-roles` - Get users with department roles

</details>

<details>
<summary><strong>Key Features</strong></summary>

- Department creation with user assignment
- Department deletion with confirmation
- User role management within departments
- Department switching for SuperAdmins

</details>

</details>

<details>
<summary><strong>7. Notification Module</strong></summary>

**Purpose**: Real-time notifications and push notification management.

<details>
<summary><strong>Components</strong></summary>

- `NotificationsWrapper.jsx` - Notification container
- `NotificationsList.jsx` - Notification list display
- `PushNotificationSettings.jsx` - Push notification configuration

</details>

<details>
<summary><strong>API Endpoints</strong></summary>

- `GET /user/notifications` - Get user notifications
- `GET /user/notifications/unread-count` - Get unread count
- `POST /user/notifications/mark-all-read` - Mark all as read
- `DELETE /user/notifications/{id}` - Delete notification
- `DELETE /user/notifications/all` - Delete all notifications

</details>

<details>
<summary><strong>Real-time Events</strong></summary>

- `new_notification` - New notification received
- `unread_count_updated` - Unread count update
- `notification_marked_read` - Notification marked as read
- `all_notifications_marked_read` - All notifications marked as read
- `notification_deleted` - Notification deleted
- `all_notifications_cleared` - All notifications cleared

</details>

<details>
<summary><strong>Key Features</strong></summary>

- Real-time notification delivery
- Push notification support
- Notification management (read, delete)
- Unread count tracking
- Toast notifications

</details>

</details>

<details>
<summary><strong>8. Push Notification Module</strong></summary>

**Purpose**: Web push notification service integration.

<details>
<summary><strong>Components</strong></summary>

- `PushNotificationContext.jsx` - Push notification state management
- `PushNotificationSettings.jsx` - Push notification UI

</details>

<details>
<summary><strong>Services</strong></summary>

- `pushService.js` - Push notification service implementation

</details>

<details>
<summary><strong>Key Features</strong></summary>

- Service worker integration
- VAPID key management
- Subscription management
- Browser notification support
- Permission handling

</details>

</details>

</details>

---

## State Management

<details>
<summary><strong>Details</strong></summary>

<details>
<summary><strong>Context Providers</strong></summary>

<details>
<summary><strong>1. AuthContext</strong></summary>

```javascript
{
  user: User | null,
  currentDepartment: string | null,
  currentRole: string | null,
  departmentRoles: Array<DepartmentRole>,
  logout: Function,
  switchDepartment: Function,
  refreshDepartmentData: Function
}
```

</details>

<details>
<summary><strong>2. TaskContext</strong></summary>

```javascript
{
  taskUpdates: Array<TaskUpdate>,
  clearTaskUpdates: Function,
  isConnected: boolean
}
```

</details>

<details>
<summary><strong>3. NotificationContext</strong></summary>

```javascript
{
  notifications: Array<Notification>,
  unreadCount: number,
  socket: Socket | null,
  isConnected: boolean,
  loadNotifications: Function,
  markAsRead: Function,
  deleteNotification: Function
}
```

</details>

<details>
<summary><strong>4. PushNotificationContext</strong></summary>

```javascript
{
  isSupported: boolean,
  isSubscribed: boolean,
  subscribe: Function,
  unsubscribe: Function
}
```

</details>

<details>
<summary><strong>5. ThemeContext</strong></summary>

```javascript
{
  colors: ThemeColors,
  toggleTheme: Function
}
```

</details>

</details>

</details>

---

## API Integration

<details>
<summary><strong>Details</strong></summary>

<details>
<summary><strong>Base Configuration</strong></summary>

- **Base URL**: Configurable via environment variables
- **Authentication**: JWT Bearer token
- **Interceptors**: Automatic token injection and error handling

</details>

<details>
<summary><strong>Error Handling</strong></summary>

- **401 Unauthorized**: Automatic logout and redirect
- **403 Forbidden**: Handle suspended accounts and department access
- **Network Errors**: Graceful degradation with user feedback

</details>

<details>
<summary><strong>Request/Response Flow</strong></summary>

```
Component → Custom Hook → API Service → Backend
                ↓
            State Update → UI Re-render
```

</details>

</details>

---

## Component Hierarchy

<details>
<summary><strong>Details</strong></summary>

```
App.jsx
├── AuthProvider
│   ├── NotificationProvider
│   │   ├── PushNotificationProvider
│   │   │   ├── TaskProvider
│   │   │   │   ├── ThemeProvider
│   │   │   │   │   └── Router
│   │   │   │   │       ├── Login.jsx
│   │   │   │   │       ├── DashboardSuperAdmin.jsx
│   │   │   │   │       ├── DashboardAdmin.jsx
│   │   │   │   │       └── DashboardUser.jsx
│   │   │   │   └── NotificationsWrapper
│   │   │   └── [Dashboard Components]
│   │   └── [Modal Components]
│   └── [Common Components]
```

</details>

---

## Routing Structure

<details>
<summary><strong>Details</strong></summary>

<details>
<summary><strong>Route Configuration</strong></summary>

```javascript
// Role-based routing
Routes:
├── / (Login) - Unauthenticated users
├── /* (DashboardSuperAdmin) - SuperAdmin users
├── /* (DashboardAdmin) - Admin users
└── /* (DashboardUser) - Regular users
```

</details>

<details>
<summary><strong>Route Guards</strong></summary>

- **Authentication Check**: Redirect to login if not authenticated
- **Active User Check**: Redirect if user is suspended
- **Department Assignment Check**: Show warning if no department assigned
- **Role-based Access**: Route to appropriate dashboard based on role

</details>

</details>

---

## Real-time Features

<details>
<summary><strong>Details</strong></summary>

<details>
<summary><strong>WebSocket Integration</strong></summary>

- **Connection**: Automatic connection on authentication
- **Rooms**: Department-specific notification rooms
- **Events**: Real-time task updates and notifications

</details>

<details>
<summary><strong>Real-time Updates</strong></summary>

- **Task Status Changes**: Immediate UI updates
- **New Notifications**: Instant notification delivery
- **User Availability**: Real-time availability status
- **Task Assignments**: Live assignment updates

</details>

<details>
<summary><strong>Fallback Mechanisms</strong></summary>

- **Polling**: Automatic fallback if WebSocket fails
- **Reconnection**: Automatic reconnection attempts
- **Offline Support**: Graceful degradation for offline scenarios

</details>

</details>

---

## Development Setup

<details>
<summary><strong>Details</strong></summary>

<details>
<summary><strong>Prerequisites</strong></summary>

- Node.js 18+
- npm or yarn

</details>

<details>
<summary><strong>Installation</strong></summary>

```bash
cd frontend
npm install
```

</details>

<details>
<summary><strong>Environment Configuration</strong></summary>

Create `.env` file:
```env
VITE_API_BASE_URL=http://localhost:5000
VITE_VAPID_PUBLIC_KEY=your_vapid_public_key
```

</details>

<details>
<summary><strong>Development Commands</strong></summary>

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run lint         # Run ESLint
npm run preview      # Preview production build
```

</details>

<details>
<summary><strong>Key Dependencies</strong></summary>

- **React 19.1.0**: Latest React with concurrent features
- **Vite 6.3.5**: Fast build tool and dev server
- **Tailwind CSS 4.1.7**: Utility-first CSS framework
- **Socket.IO Client 4.8.1**: Real-time communication
- **Axios 1.9.0**: HTTP client for API calls

</details>

</details>

---

## Feature Module Summary

<details>
<summary><strong>Details</strong></summary>

| Module | Components | API Endpoints | State Context | Real-time |
|--------|------------|---------------|---------------|-----------|
| Authentication | 2 | 4 | AuthContext | ❌ |
| Dashboard | 6 | 0 | Multiple | ❌ |
| Task Management | 8 | 9 | TaskContext | ✅ |
| Temporary Tasks | 4 | 6 | TaskContext | ✅ |
| User Management | 4 | 6 | AuthContext | ❌ |
| Department Management | 3 | 3 | AuthContext | ❌ |
| Notifications | 3 | 6 | NotificationContext | ✅ |
| Push Notifications | 2 | 0 | PushNotificationContext | ✅ |

</details>

---

## Integration Points

<details>
<summary><strong>Details</strong></summary>

<details>
<summary><strong>Backend Integration</strong></summary>

- **REST API**: All CRUD operations
- **WebSocket**: Real-time updates and notifications
- **Google OAuth**: Authentication flow

</details>

<details>
<summary><strong>External Services</strong></summary>

- **Google OAuth**: User authentication
- **Push Notifications**: Browser notifications
- **Service Worker**: Offline support and push notifications

</details>

</details>

---

## Performance Considerations

<details>
<summary><strong>Details</strong></summary>

<details>
<summary><strong>Optimization Strategies</strong></summary>

- **Code Splitting**: Route-based lazy loading
- **Memoization**: React.memo and useMemo for expensive operations
- **Virtual Scrolling**: For large task lists
- **Debouncing**: Search and filter inputs
- **Caching**: API response caching

</details>

</details>