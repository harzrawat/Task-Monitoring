# Component Hierarchy Diagram 🏗️

## Task Exchange Management System Frontend

This diagram shows the parent-child relationships between components in the frontend application.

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
    
    %% Header Components
    Header --> DepartmentSelect[DepartmentSelect.jsx]
    Header --> MarkUnavailableModal[MarkUnavailableModal.jsx]
    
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
    TaskTable --> LoadingSpinner[LoadingSpinner.jsx]
    
    TaskCard --> AssignTaskModal[AssignTaskModal.jsx]
    
    %% Task Creation Components
    CreateTaskTab --> TaskCreationForm[TaskCreationForm.jsx]
    TaskCreationForm --> TaskFormFields[TaskFormFields.jsx]
    TaskCreationForm --> SchedulingConfig[SchedulingConfig.jsx]
    TaskCreationForm --> TimeWindowConfig[TimeWindowConfig.jsx]
    
    %% Temporary Tasks
    TemporaryTasksTab --> TemporaryTasksTable[TemporaryTasksTable.jsx]
    TemporaryTasksTable --> TaskCard
    TemporaryTasksTable --> BulkAssignTasksModal[BulkAssignTasksModal.jsx]
    
    %% Historical Tasks
    HistoricalTasksTab --> TaskTable
    
    %% User Management
    UserManagementTab --> UserManagementTable[UserManagementTable.jsx]
    UserManagementTable --> UserMultiSelect[UserMultiSelect.jsx]
    UserManagementTable --> EditAssignmentModal[EditAssignmentModal.jsx]
    
    %% Unavailable Users
    UnavailableUsersTab --> UnavailableUsersTable[UnavailableUsersTable.jsx]
    
    %% SuperAdmin Specific
    DashboardSuperAdmin --> DepartmentManagementModal[DepartmentManagementModal.jsx]
    DepartmentManagementModal --> DeleteDepartmentModal[DeleteDepartmentModal.jsx]
    
    %% User Dashboard (Simplified)
    DashboardUser --> TaskTable
    DashboardUser --> TemporaryTasksTable
    DashboardUser --> TaskFilters
    DashboardUser --> Header
    
    %% Notifications System
    NotificationsWrapper --> NotificationsList[NotificationsList.jsx]
    NotificationsWrapper --> PushNotificationSettings[PushNotificationSettings.jsx]
    
    %% Common Components
    LoadingSpinner --> Modal[Modal.jsx]
    EmptyState[EmptyState.jsx]
    ExchangeSelect[ExchangeSelect.jsx]
    
    %% Styling with better contrast
    classDef page fill:#e3f2fd,stroke:#1565c0,stroke-width:3px,color:#0d47a1,font-weight:bold
    classDef layout fill:#f1e8ff,stroke:#6a1b9a,stroke-width:3px,color:#4a148c,font-weight:bold
    classDef component fill:#e8f5e8,stroke:#2e7d32,stroke-width:3px,color:#1b5e20,font-weight:bold
    classDef modal fill:#fff8e1,stroke:#f57c00,stroke-width:3px,color:#e65100,font-weight:bold
    classDef context fill:#fce4ec,stroke:#c2185b,stroke-width:3px,color:#880e4f,font-weight:bold
    classDef common fill:#f1f8e9,stroke:#388e3c,stroke-width:3px,color:#1b5e20,font-weight:bold
    
    class App,Router,Login,DashboardAdmin,DashboardSuperAdmin,DashboardUser page
    class DashboardLayout,Header,DashboardTabs layout
    class TasksTab,CreateTaskTab,TemporaryTasksTab,HistoricalTasksTab,UserManagementTab,UnavailableUsersTab,TaskTable,TaskCard,TaskCreationForm,TaskFormFields,SchedulingConfig,TimeWindowConfig,TemporaryTasksTable,UserManagementTable,UnavailableUsersTable,TaskFilters,ScheduledTasksTable component
    class EditTaskModal,DeleteConfirmModal,AssignTaskModal,BulkAssignTasksModal,EditAssignmentModal,MarkUnavailableModal,DepartmentManagementModal,DeleteDepartmentModal modal
    class AuthContext,ThemeContext,NotificationContext,PushNotificationContext,TaskContext context
    class LoadingSpinner,Modal,EmptyState,ExchangeSelect,DepartmentSelect,NotificationsWrapper,NotificationsList,PushNotificationSettings common
```

## Component Categories

### 📄 **Pages** (Top Level)
- **App.jsx** - Root application component
- **Router** - Route management and authentication flow
- **Login.jsx** - Authentication page
- **DashboardAdmin.jsx** - Admin dashboard
- **DashboardSuperAdmin.jsx** - Super admin dashboard  
- **DashboardUser.jsx** - User dashboard

### 🏗️ **Layout Components**
- **DashboardLayout.jsx** - Main layout wrapper
- **Header.jsx** - Navigation and user controls
- **DashboardTabs.jsx** - Tab container for dashboard sections

### 🎯 **Feature Components**
- **TasksTab.jsx** - Task management interface
- **CreateTaskTab.jsx** - Task creation interface
- **TemporaryTasksTab.jsx** - Temporary task management
- **HistoricalTasksTab.jsx** - Historical task viewing
- **UserManagementTab.jsx** - User administration
- **UnavailableUsersTab.jsx** - Unavailable user management

### 📊 **Data Display Components**
- **TaskTable.jsx** - Main task listing table
- **TaskCard.jsx** - Individual task display card
- **ScheduledTasksTable.jsx** - Scheduled tasks display
- **TemporaryTasksTable.jsx** - Temporary tasks display
- **UserManagementTable.jsx** - User management table
- **UnavailableUsersTable.jsx** - Unavailable users table

### 📝 **Form Components**
- **TaskCreationForm.jsx** - Task creation form
- **TaskFormFields.jsx** - Reusable task form fields
- **SchedulingConfig.jsx** - Task scheduling configuration
- **TimeWindowConfig.jsx** - Time window configuration
- **TaskFilters.jsx** - Task filtering interface

### 🔧 **Modal Components**
- **EditTaskModal.jsx** - Task editing modal
- **DeleteConfirmModal.jsx** - Confirmation dialogs
- **AssignTaskModal.jsx** - Task assignment modal
- **BulkAssignTasksModal.jsx** - Bulk task assignment
- **EditAssignmentModal.jsx** - Assignment editing
- **MarkUnavailableModal.jsx** - User unavailability marking
- **DepartmentManagementModal.jsx** - Department management
- **DeleteDepartmentModal.jsx** - Department deletion

### 🔔 **Notification Components**
- **NotificationsWrapper.jsx** - Notification system wrapper
- **NotificationsList.jsx** - Notification listing
- **PushNotificationSettings.jsx** - Push notification configuration

### 🎨 **Common Components**
- **LoadingSpinner.jsx** - Loading indicators
- **Modal.jsx** - Base modal component
- **EmptyState.jsx** - Empty state displays
- **DepartmentSelect.jsx** - Department selection dropdown
- **ExchangeSelect.jsx** - Exchange selection dropdown

### 🌐 **Context Providers**
- **AuthContext.jsx** - Authentication state management
- **ThemeContext.jsx** - Theme and styling state
- **NotificationContext.jsx** - Notification state management
- **PushNotificationContext.jsx** - Push notification state
- **TaskContext.jsx** - Task state management
