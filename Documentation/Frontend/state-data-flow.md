# State & Data Flow Diagram 🔄

## Overview
This diagram maps how state and data flow through the Task Exchange Management System frontend application, showing state ownership, props passing, API calls, and data transformations.

## State Management Architecture

### Context Providers (Global State)
The application uses React Context for global state management with the following providers:

- **AuthContext**: User authentication, profile, and department management
- **TaskContext**: Real-time task updates and WebSocket connections
- **NotificationContext**: WebSocket notifications and real-time updates
- **PushNotificationContext**: Push notification management
- **ThemeContext**: UI theme and styling preferences

### Local State
Components maintain local state for UI-specific concerns like:
- Form inputs and validation
- Modal visibility
- Component-specific filters and sorting
- Temporary UI state

## Data Flow Diagram

```mermaid
flowchart TB
    %% External Services
    subgraph "External Services"
        API["Backend API<br/>(Flask)"]
        WS["WebSocket Server<br/>(Socket.IO)"]
        PUSH["Push Notification<br/>Service"]
        GOOGLE["Google OAuth<br/>Service"]
    end

    %% Context Providers
    subgraph "Global State (Context)"
        AUTH["AuthContext<br/>• user<br/>• currentDepartment<br/>• currentRole<br/>• departmentRoles"]
        TASK["TaskContext<br/>• taskUpdates<br/>• WebSocket connection"]
        NOTIF["NotificationContext<br/>• socket<br/>• notifications<br/>• isConnected"]
        PUSH_CTX["PushNotificationContext<br/>• pushEnabled<br/>• subscription"]
        THEME["ThemeContext<br/>• theme<br/>• preferences"]
    end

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

    %% Hooks
    subgraph "Custom Hooks"
        HOOKS["Custom Hooks<br/>• useAuth<br/>• useTasks<br/>• useNotifications"]
    end

    %% Data Flow Connections
    %% Authentication Flow
    GOOGLE -->|OAuth redirect| LOGIN
    LOGIN -->|Google login| API
    API -->|JWT token| AUTH
    AUTH -->|user data| DASH_USER
    AUTH -->|user data| DASH_ADMIN
    AUTH -->|user data| DASH_SUPER

    %% API Data Flow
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

    %% WebSocket Flow
    WS -->|real-time updates| NOTIF
    NOTIF -->|socket events| TASK
    TASK -->|task status updates| TASK_TABLE
    TASK -->|task status updates| TASK_CARD

    %% Push Notifications
    PUSH_SVC -->|subscription| PUSH
    PUSH -->|notifications| PUSH_CTX
    PUSH_CTX -->|push state| DASH_HEADER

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

    %% Form and Modal Flow
    FORMS -->|form data| API_SVC
    MODALS -->|modal state| DASH_USER
    MODALS -->|modal state| DASH_ADMIN
    MODALS -->|modal state| DASH_SUPER

    %% Custom Hooks
    HOOKS -->|context access| AUTH
    HOOKS -->|context access| TASK
    HOOKS -->|context access| NOTIF

    %% Styling
    classDef contextProvider fill:#e1f5fe,stroke:#01579b,stroke-width:2px,color:#000000
    classDef service fill:#f3e5f5,stroke:#4a148c,stroke-width:2px,color:#000000
    classDef page fill:#e8f5e8,stroke:#1b5e20,stroke-width:2px,color:#000000
    classDef component fill:#fff3e0,stroke:#e65100,stroke-width:2px,color:#000000
    classDef external fill:#ffebee,stroke:#c62828,stroke-width:2px,color:#000000

    class AUTH,TASK,NOTIF,PUSH_CTX,THEME contextProvider
    class API_SVC,PUSH_SVC service
    class LOGIN,DASH_USER,DASH_ADMIN,DASH_SUPER page
    class TASK_TABLE,TASK_CARD,TASK_FILTERS,DASH_HEADER,FORMS,MODALS component
    class API,WS,PUSH,GOOGLE external
```

## Detailed Data Flow Patterns

### 1. Authentication Flow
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

### 2. Task Management Flow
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

### 3. Real-time Updates Flow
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

## State Ownership Patterns

### Global State (Context)
- **User Authentication**: AuthContext manages user profile, departments, and roles
- **Real-time Data**: TaskContext and NotificationContext handle WebSocket connections
- **UI Preferences**: ThemeContext manages theme and styling preferences
- **Push Notifications**: PushNotificationContext manages push subscription state

### Local State
- **Form Data**: Individual form components manage their own input state
- **UI State**: Components manage modal visibility, dropdown states, and filters
- **Temporary Data**: Components cache API responses and manage loading states

### Derived State
- **Filtered Tasks**: Computed from global task state and local filter criteria
- **User Permissions**: Derived from user role and department context
- **Real-time Updates**: Merged with cached API data for seamless updates



