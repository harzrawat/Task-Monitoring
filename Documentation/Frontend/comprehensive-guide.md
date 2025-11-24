# Task Exchange Management System - Frontend Comprehensive Guide 🚀

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture & Tech Stack](#architecture--tech-stack)
3. [Application Structure](#application-structure)
4. [Component Architecture](#component-architecture)
5. [State Management](#state-management)
6. [Data Flow & API Integration](#data-flow--api-integration)
7. [Feature Modules](#feature-modules)
8. [Real-time Features](#real-time-features)
9. [Routing & Authentication](#routing--authentication)
10. [Development Setup](#development-setup)

---

## Project Overview

The Task Exchange Management System is a React-based frontend application that provides comprehensive task management capabilities for different user roles (SuperAdmin, Admin, User). The system supports real-time updates, push notifications, and multi-department management.

### Key Features
- **Role-based Access Control**: Different dashboards for SuperAdmin, Admin, and User roles
- **Real-time Updates**: WebSocket integration for live task and notification updates
- **Push Notifications**: Browser-based push notification support
- **Multi-department Management**: Department-specific task and user management
- **Task Scheduling**: Advanced task creation with scheduling capabilities
- **Temporary Assignments**: Flexible temporary task assignment system

---

## Architecture & Tech Stack

### Technology Stack
- **Framework**: React 19.1.0 with Vite 6.3.5
- **Styling**: Tailwind CSS 4.1.7
- **State Management**: React Context API
- **HTTP Client**: Axios 1.9.0
- **Real-time**: Socket.IO Client 4.8.1
- **Routing**: React Router DOM 7.6.1
- **Authentication**: Google OAuth with JWT

### Architecture Pattern
The application follows a **Component-Based Architecture** with:
- **Context Providers** for global state management
- **Service Layer** for API communication
- **Custom Hooks** for business logic
- **Component Hierarchy** for UI organization

---

## Application Structure

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── common/         # Shared components (LoadingSpinner, Modal, etc.)
│   │   ├── dashboard/      # Dashboard-specific components
│   │   ├── forms/          # Form components
│   │   ├── layout/         # Layout components
│   │   ├── modals/         # Modal components
│   │   ├── notifications/  # Notification components
│   │   ├── tasks/          # Task-related components
│   │   └── users/          # User management components
│   ├── pages/              # Main application pages
│   ├── context/            # React Context providers
│   ├── hooks/              # Custom React hooks
│   ├── services/           # API and external services
│   ├── utils/              # Utility functions
│   ├── routes/             # Routing configuration
│   ├── config/             # Configuration files
│   └── styles/             # Global styles
```

---

## Component Architecture

### Component Hierarchy

```mermaid
graph TD
    %% Root Application
    App[App.jsx] --> Router[Router/index.jsx]
    
    %% Authentication Flow
    Router --> Login[Login.jsx]
    Router --> DashboardAdmin[DashboardAdmin.jsx]
    Router --> DashboardSuperAdmin[DashboardSuperAdmin.jsx]
    Router --> DashboardUser[DashboardUser.jsx]
    
    %% Context Providers (Global State)
    App --> AuthContext[AuthContext.jsx]
    App --> ThemeContext[ThemeContext.jsx]
    App --> NotificationContext[NotificationContext.jsx]
    App --> PushNotificationContext[PushNotificationContext.jsx]
    App --> TaskContext[TaskContext.jsx]
    
    %% Dashboard Layout Structure
    DashboardAdmin --> DashboardLayout[DashboardLayout.jsx]
    DashboardSuperAdmin --> DashboardLayout
    DashboardUser --> DashboardLayout
    
    DashboardLayout --> Header[Header.jsx]
    DashboardLayout --> DashboardTabs[DashboardTabs.jsx]
    DashboardLayout --> NotificationsWrapper[NotificationsWrapper.jsx]
    
    %% Dashboard Tabs (Admin/SuperAdmin)
    DashboardTabs --> TasksTab[TasksTab.jsx]
    DashboardTabs --> CreateTaskTab[CreateTaskTab.jsx]
    DashboardTabs --> TemporaryTasksTab[TemporaryTasksTab.jsx]
    DashboardTabs --> HistoricalTasksTab[HistoricalTasksTab.jsx]
    DashboardTabs --> UserManagementTab[UserManagementTab.jsx]
    DashboardTabs --> UnavailableUsersTab[UnavailableUsersTab.jsx]
    
    %% Task Management Components
    TasksTab --> TaskTable[TaskTable.jsx]
    TasksTab --> TaskFilters[TaskFilters.jsx]
    TasksTab --> ScheduledTasksTable[ScheduledTasksTable.jsx]
    
    TaskTable --> TaskCard[TaskCard.jsx]
    TaskTable --> EditTaskModal[EditTaskModal.jsx]
    TaskTable --> DeleteConfirmModal[DeleteConfirmModal.jsx]
    
    %% User Dashboard (Simplified)
    DashboardUser --> TaskTable
    DashboardUser --> TemporaryTasksTable
    DashboardUser --> TaskFilters
    DashboardUser --> Header
    
    %% Styling
    classDef page fill:#e3f2fd,stroke:#1565c0,stroke-width:3px,color:#0d47a1,font-weight:bold
    classDef layout fill:#f1e8ff,stroke:#6a1b9a,stroke-width:3px,color:#4a148c,font-weight:bold
    classDef component fill:#e8f5e8,stroke:#2e7d32,stroke-width:3px,color:#1b5e20,font-weight:bold
    classDef context fill:#fce4ec,stroke:#c2185b,stroke-width:3px,color:#880e4f,font-weight:bold
    
    class App,Router,Login,DashboardAdmin,DashboardSuperAdmin,DashboardUser page
    class DashboardLayout,Header,DashboardTabs layout
    class TasksTab,CreateTaskTab,TemporaryTasksTab,HistoricalTasksTab,UserManagementTab,UnavailableUsersTab,TaskTable,TaskCard component
    class AuthContext,ThemeContext,NotificationContext,PushNotificationContext,TaskContext context
```

### Component Categories

#### 📄 **Pages** (Top Level)
- **App.jsx** - Root application component with context providers
- **Router** - Route management and authentication flow
- **Login.jsx** - Google OAuth authentication page
- **DashboardAdmin.jsx** - Admin dashboard with full management capabilities
- **DashboardSuperAdmin.jsx** - SuperAdmin dashboard with system-wide access
- **DashboardUser.jsx** - User dashboard for task viewing and updates

#### 🏗️ **Layout Components**
- **DashboardLayout.jsx** - Common dashboard layout wrapper
- **Header.jsx** - Navigation, user controls, and department selection
- **DashboardTabs.jsx** - Tab container for dashboard sections

#### 🎯 **Feature Components**
- **TasksTab.jsx** - Main task management interface
- **CreateTaskTab.jsx** - Task creation with scheduling
- **TemporaryTasksTab.jsx** - Temporary task assignment management
- **HistoricalTasksTab.jsx** - Historical task viewing and analysis
- **UserManagementTab.jsx** - User administration and role management
- **UnavailableUsersTab.jsx** - Unavailable user management

#### 📊 **Data Display Components**
- **TaskTable.jsx** - Main task listing with sorting and pagination
- **TaskCard.jsx** - Individual task display with actions
- **ScheduledTasksTable.jsx** - Scheduled tasks display
- **TemporaryTasksTable.jsx** - Temporary tasks display
- **UserManagementTable.jsx** - User management table
- **UnavailableUsersTable.jsx** - Unavailable users table

#### 🔧 **Modal Components**
- **EditTaskModal.jsx** - Task editing interface
- **DeleteConfirmModal.jsx** - Confirmation dialogs
- **AssignTaskModal.jsx** - Task assignment interface
- **BulkAssignTasksModal.jsx** - Bulk task assignment
- **EditAssignmentModal.jsx** - Assignment editing
- **MarkUnavailableModal.jsx** - User unavailability marking
- **DepartmentManagementModal.jsx** - Department management (SuperAdmin)

#### 🔔 **Notification Components**
- **NotificationsWrapper.jsx** - Notification system container
- **NotificationsList.jsx** - Notification listing and management
- **PushNotificationSettings.jsx** - Push notification configuration

---

## State Management

### Context Providers Architecture

The application uses React Context for global state management with the following providers:

```mermaid
flowchart TB
    %% Context Providers
    subgraph "Global State (Context)"
        AUTH["AuthContext<br/>• user<br/>• currentDepartment<br/>• currentRole<br/>• departmentRoles"]
        TASK["TaskContext<br/>• taskUpdates<br/>• WebSocket connection"]
        NOTIF["NotificationContext<br/>• socket<br/>• notifications<br/>• isConnected"]
        PUSH_CTX["PushNotificationContext<br/>• pushEnabled<br/>• subscription"]
        THEME["ThemeContext<br/>• theme<br/>• preferences"]
    end

    %% External Services
    subgraph "External Services"
        API["Backend API<br/>(Flask)"]
        WS["WebSocket Server<br/>(Socket.IO)"]
        PUSH["Push Notification<br/>Service"]
        GOOGLE["Google OAuth<br/>Service"]
    end

    %% Data Flow
    GOOGLE -->|OAuth redirect| AUTH
    API -->|JWT token| AUTH
    WS -->|real-time updates| NOTIF
    NOTIF -->|socket events| TASK
    PUSH -->|notifications| PUSH_CTX

    classDef contextProvider fill:#e1f5fe,stroke:#01579b,stroke-width:2px,color:#000000
    classDef external fill:#ffebee,stroke:#c62828,stroke-width:2px,color:#000000

    class AUTH,TASK,NOTIF,PUSH_CTX,THEME contextProvider
    class API,WS,PUSH,GOOGLE external
```

### Context Details

#### 1. **AuthContext** - Authentication & User Management
```javascript
{
  user: User | null,                    // Current user profile
  currentDepartment: string | null,     // Active department
  currentRole: 'superadmin' | 'admin' | 'user' | null,  // User role
  departmentRoles: Array<DepartmentRole>, // User's roles across departments
  logout: Function,                     // Logout function
  switchDepartment: Function,           // Department switching
  refreshDepartmentData: Function,      // Refresh department data
  clearSavedDepartment: Function        // Clear saved department preference
}
```

**Department Persistence**: The selected department is automatically saved to `localStorage` and persists across:
- ✅ Page refreshes
- ✅ Browser restarts  
- ✅ Logout/login cycles
- ✅ Different browser sessions (same browser)

The system validates saved departments against current user permissions and falls back to the highest priority role if the saved department is no longer valid.

#### 2. **TaskContext** - Task State & Real-time Updates
```javascript
{
  taskUpdates: Array<TaskUpdate>,       // Real-time task updates
  clearTaskUpdates: Function,           // Clear updates
  isConnected: boolean                  // WebSocket connection status
}
```

#### 3. **NotificationContext** - Real-time Notifications
```javascript
{
  notifications: Array<Notification>,   // User notifications
  unreadCount: number,                  // Unread notification count
  socket: Socket | null,                // WebSocket connection
  isConnected: boolean,                 // Connection status
  loadNotifications: Function,          // Load notifications
  markAsRead: Function,                 // Mark as read
  deleteNotification: Function          // Delete notification
}
```

#### 4. **PushNotificationContext** - Push Notification Management
```javascript
{
  isSupported: boolean,                 // Browser support
  isSubscribed: boolean,                // Subscription status
  subscribe: Function,                  // Subscribe to push
  unsubscribe: Function                 // Unsubscribe from push
}
```

#### 5. **ThemeContext** - UI Theme Management
```javascript
{
  colors: ThemeColors,                  // Theme colors
  toggleTheme: Function                 // Theme toggle
}
```

### State Ownership Patterns

- **Global State**: User authentication, real-time data, UI preferences
- **Local State**: Form inputs, modal visibility, component-specific filters
- **Derived State**: Filtered tasks, user permissions, real-time updates

---

## Data Flow & API Integration

### Data Flow Architecture

```mermaid
flowchart TB
    %% Services Layer
    subgraph "Services Layer"
        API_SVC["api.js<br/>• HTTP requests<br/>• Auth interceptors<br/>• Error handling"]
        PUSH_SVC["pushService.js<br/>• Push subscription<br/>• Notification handling"]
    end

    %% Pages
    subgraph "Pages"
        LOGIN["Login.jsx<br/>(Local state: form data)"]
        DASH_USER["DashboardUser.jsx<br/>(Local state: filters, modals)"]
        DASH_ADMIN["DashboardAdmin.jsx<br/>(Local state: filters, modals)"]
        DASH_SUPER["DashboardSuperAdmin.jsx<br/>(Local state: filters, modals)"]
    end

    %% Components
    subgraph "Components"
        TASK_TABLE["TaskTable.jsx<br/>(Local state: sorting, pagination)"]
        TASK_CARD["TaskCard.jsx<br/>(Local state: expanded state)"]
        TASK_FILTERS["TaskFilters.jsx<br/>(Local state: filter values)"]
        DASH_HEADER["DashboardHeader.jsx<br/>(Local state: dropdown state)"]
        FORMS["Form Components<br/>(Local state: form data, validation)"]
        MODALS["Modal Components<br/>(Local state: visibility)"]
    end

    %% Data Flow Connections
    API_SVC -->|HTTP requests| API
    API -->|JSON responses| API_SVC
    API_SVC -->|data| TASK_TABLE
    API_SVC -->|data| TASK_CARD
    API_SVC -->|data| DASH_HEADER

    %% Context Dependencies
    AUTH -->|user, department| TASK
    AUTH -->|user, department| NOTIF
    TASK -->|taskUpdates| TASK_TABLE
    TASK -->|taskUpdates| TASK_CARD
    NOTIF -->|notifications| DASH_HEADER

    %% Component Hierarchy
    DASH_USER --> TASK_TABLE
    DASH_USER --> TASK_CARD
    DASH_USER --> TASK_FILTERS
    DASH_USER --> DASH_HEADER
    DASH_ADMIN --> TASK_TABLE
    DASH_ADMIN --> TASK_FILTERS
    DASH_ADMIN --> DASH_HEADER
    DASH_SUPER --> TASK_TABLE
    DASH_SUPER --> TASK_FILTERS
    DASH_SUPER --> DASH_HEADER

    classDef service fill:#f3e5f5,stroke:#4a148c,stroke-width:2px,color:#000000
    classDef page fill:#e8f5e8,stroke:#1b5e20,stroke-width:2px,color:#000000
    classDef component fill:#fff3e0,stroke:#e65100,stroke-width:2px,color:#000000

    class API_SVC,PUSH_SVC service
    class LOGIN,DASH_USER,DASH_ADMIN,DASH_SUPER page
    class TASK_TABLE,TASK_CARD,TASK_FILTERS,DASH_HEADER,FORMS,MODALS component
```

### API Integration Patterns

#### Request Flow
```
Component → Custom Hook → API Service → Backend
                ↓
            State Update → UI Re-render
```

#### Authentication Flow
```mermaid
sequenceDiagram
    participant U as User
    participant L as Login Component
    participant G as Google OAuth
    participant A as AuthContext
    participant API as Backend API
    participant R as Router

    U->>L: Click Google Login
    L->>G: Redirect to Google OAuth
    G->>API: OAuth callback with code
    API->>API: Exchange code for token
    API->>L: Redirect with JWT token
    L->>A: Store token & fetch user profile
    A->>API: GET /user/profile
    API->>A: User data with departments
    A->>R: Update user state
    R->>U: Redirect to appropriate dashboard
```

#### Task Management Flow
```mermaid
sequenceDiagram
    participant U as User
    participant TT as TaskTable
    participant TC as TaskContext
    participant API as API Service
    participant B as Backend
    participant WS as WebSocket

    U->>TT: Update task status
    TT->>API: POST /admin/tasks/update-status
    API->>B: Update task in database
    B->>WS: Emit task_status_updated
    WS->>TC: Receive real-time update
    TC->>TT: Update task list
    TC->>U: Show notification toast
```

### API Configuration

- **Base URL**: Configurable via environment variables
- **Authentication**: JWT Bearer token with automatic injection
- **Error Handling**: 401/403 responses trigger automatic logout
- **Interceptors**: Request/response transformation and error handling

---

## Feature Modules

### 1. **Authentication Module**
**Purpose**: User authentication, authorization, and role-based access control.

**Components**: `Login.jsx`, `AuthContext.jsx`
**API Endpoints**: 
- `GET /login/google` - Google OAuth redirect
- `POST /auth/logout` - User logout
- `GET /user/profile` - Get user profile
- `GET /user/data` - Get user data

**Key Features**:
- Google OAuth integration
- Multi-department role management
- Automatic token refresh
- Role-based routing
- Department switching for SuperAdmins

### 2. **Dashboard Module**
**Purpose**: Main application interface with role-specific dashboards.

**Components**: `DashboardSuperAdmin.jsx`, `DashboardAdmin.jsx`, `DashboardUser.jsx`, `DashboardLayout.jsx`, `DashboardHeader.jsx`, `DashboardTabs.jsx`

**Features by Role**:
- **SuperAdmin**: Full system access, department management, user role management
- **Admin**: Department-specific task and user management
- **User**: View assigned tasks, update task status, manage temporary assignments

### 3. **Task Management Module**
**Purpose**: Core task creation, assignment, and management functionality.

**Components**: `TaskTable.jsx`, `TaskCard.jsx`, `TaskFilters.jsx`, `CreateTaskTab.jsx`, `EditTaskModal.jsx`, `AssignTaskModal.jsx`, `BulkAssignTasksModal.jsx`, `DeleteConfirmModal.jsx`

**API Endpoints**:
- `POST /admin/tasks/create` - Create new task
- `GET /admin/tasks` - Get all tasks (admin)
- `GET /user/tasks` - Get user tasks
- `PUT /admin/tasks/{id}` - Update task
- `DELETE /admin/tasks/{id}` - Delete task
- `POST /admin/tasks/update-status` - Update task status
- `POST /user/tasks/update-status` - User update task status
- `POST /admin/tasks/comment` - Add task comment
- `POST /user/tasks/comment` - User add comment

**Key Features**:
- Task creation with scheduling
- Real-time status updates
- Task filtering and search
- Bulk operations
- Task comments and history
- Exchange-based task organization

### 4. **Temporary Task Module**
**Purpose**: Handles temporary task assignments and management.

**Components**: `TemporaryTasksTab.jsx`, `TemporaryTasksTable.jsx`, `ScheduledTasksTable.jsx`, `EditAssignmentModal.jsx`

**API Endpoints**:
- `GET /admin/temporary-tasks` - Get all temporary tasks
- `GET /user/temporary-tasks/my-tasks` - Get user's temporary tasks
- `POST /user/tasks/assign-temporarily` - Assign task temporarily
- `POST /user/temporary-tasks/update-status` - Update temporary task status
- `PUT /user/temporary-tasks/update-assignment` - Update assignment
- `DELETE /user/temporary-tasks/delete-assignment` - Delete assignment

**Key Features**:
- Temporary task assignment
- Assignment scheduling
- Status tracking
- Assignment modification
- Department-specific filtering

### 5. **User Management Module**
**Purpose**: Manages users, roles, and department assignments.

**Components**: `UserManagementTab.jsx`, `UserManagementTable.jsx`, `UserMultiSelect.jsx`, `MarkUnavailableModal.jsx`

**API Endpoints**:
- `GET /admin/users/all` - Get all users (admin)
- `GET /superadmin/departments` - Get departments (superadmin)
- `POST /admin/users/update-flag` - Update user status
- `POST /user/mark-unavailable` - Mark user unavailable
- `GET /admin/unavailable-users` - Get unavailable users
- `POST /admin/users/update-role` - Update user role

**Key Features**:
- User status management (active/suspended)
- Role assignment and updates
- Department assignment
- Unavailability management
- User filtering and search

### 6. **Department Management Module**
**Purpose**: Handles department creation, deletion, and user assignment (SuperAdmin only).

**Components**: `DepartmentManagementModal.jsx`, `DeleteDepartmentModal.jsx`, `DepartmentSelect.jsx`

**API Endpoints**:
- `POST /admin/departments/create-and-assign` - Create department and assign users
- `DELETE /superadmin/departments/delete` - Delete department
- `GET /departments/users/with-roles` - Get users with department roles

**Key Features**:
- Department creation with user assignment
- Department deletion with confirmation
- User role management within departments
- Department switching for SuperAdmins

### 7. **Notification Module**
**Purpose**: Real-time notifications and push notification management.

**Components**: `NotificationsWrapper.jsx`, `NotificationsList.jsx`, `PushNotificationSettings.jsx`

**API Endpoints**:
- `GET /user/notifications` - Get user notifications
- `GET /user/notifications/unread-count` - Get unread count
- `POST /user/notifications/mark-all-read` - Mark all as read
- `DELETE /user/notifications/{id}` - Delete notification
- `DELETE /user/notifications/all` - Delete all notifications

**Real-time Events**:
- `new_notification` - New notification received
- `unread_count_updated` - Unread count update
- `notification_marked_read` - Notification marked as read
- `all_notifications_marked_read` - All notifications marked as read
- `notification_deleted` - Notification deleted
- `all_notifications_cleared` - All notifications cleared

**Key Features**:
- Real-time notification delivery
- Push notification support
- Notification management (read, delete)
- Unread count tracking
- Toast notifications

### 8. **Push Notification Module**
**Purpose**: Web push notification service integration.

**Components**: `PushNotificationContext.jsx`, `PushNotificationSettings.jsx`
**Services**: `pushService.js`

**Key Features**:
- Service worker integration
- VAPID key management
- Subscription management
- Browser notification support
- Permission handling

---

## Real-time Features

### WebSocket Integration

#### Connection Management
- **Auto-reconnection**: Automatic reconnection on connection loss
- **Room Management**: Join department-specific rooms for targeted updates
- **Event Handling**: Centralized event handling in context providers

#### Real-time Updates Flow
```mermaid
sequenceDiagram
    participant NC as NotificationContext
    participant WS as WebSocket Server
    participant TC as TaskContext
    participant TT as TaskTable
    participant U as User

    NC->>WS: Connect & join rooms
    WS->>NC: Connection established
    NC->>TC: Share socket connection
    WS->>TC: task_status_updated event
    TC->>TT: Update task data
    TC->>U: Show toast notification
    TC->>TT: Trigger re-render
```

#### Real-time Updates
- **Task Status Changes**: Immediate UI updates when tasks are modified
- **User Availability**: Real-time updates for user availability status
- **Notifications**: Instant notification delivery for important events

#### Fallback Mechanisms
- **Polling**: Automatic fallback if WebSocket fails
- **Reconnection**: Automatic reconnection attempts
- **Offline Support**: Graceful degradation for offline scenarios

---

## Routing & Authentication

### Route Configuration
```javascript
// Role-based routing
Routes:
├── / (Login) - Unauthenticated users
├── /* (DashboardSuperAdmin) - SuperAdmin users
├── /* (DashboardAdmin) - Admin users
└── /* (DashboardUser) - Regular users
```

### Route Guards
- **Authentication Check**: Redirect to login if not authenticated
- **Active User Check**: Redirect if user is suspended
- **Department Assignment Check**: Show warning if no department assigned
- **Role-based Access**: Route to appropriate dashboard based on role

### Authentication Flow
1. User clicks Google Login
2. Redirect to Google OAuth
3. Google redirects back with authorization code
4. Backend exchanges code for JWT token
5. Frontend stores token and fetches user profile
6. Router redirects to appropriate dashboard based on role

---

## Development Setup

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation
```bash
cd frontend
npm install
```

### Environment Configuration
Create `.env` file:
```env
VITE_API_BASE_URL=http://localhost:5000
VITE_VAPID_PUBLIC_KEY=your_vapid_public_key
```

### Development Commands
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run lint         # Run ESLint
npm run preview      # Preview production build
```

### Key Dependencies
- **React 19.1.0**: Latest React with concurrent features
- **Vite 6.3.5**: Fast build tool and dev server
- **Tailwind CSS 4.1.7**: Utility-first CSS framework
- **Socket.IO Client 4.8.1**: Real-time communication
- **Axios 1.9.0**: HTTP client for API calls

### Performance Considerations
- **Code Splitting**: Route-based lazy loading
- **Memoization**: React.memo and useMemo for expensive operations
- **Virtual Scrolling**: For large task lists
- **Debouncing**: Search and filter inputs
- **Caching**: API response caching

---

## Integration Summary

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

### Integration Points
- **Backend Integration**: REST API for CRUD operations, WebSocket for real-time updates
- **External Services**: Google OAuth for authentication, Push Notifications for browser notifications
- **Service Worker**: Offline support and push notification handling

This comprehensive guide provides all the essential information needed for new developers to understand and work with the Task Exchange Management System frontend application.
