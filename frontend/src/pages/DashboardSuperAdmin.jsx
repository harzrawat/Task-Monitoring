import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { filterTasks, getEmptyFilters } from '../utils/taskFilters';
import { 
  useDashboardData, 
  useTaskManagement, 
  useUserManagement 
} from '../hooks/dashboard';
import {
  DashboardLayout,
  DashboardHeader,
  DashboardTabs,
  TasksTab,
  CreateTaskTab,
  TemporaryTasksTab,
  HistoricalTasksTab,
  UserManagementTab,
  UnavailableUsersTab
} from '../components/dashboard';
import NotificationsWrapper from '../components/notifications/NotificationsWrapper';
import DepartmentManagementModal from '../components/modals/DepartmentManagementModal';

const DashboardSuperAdmin = () => {
  const { user, currentDepartment, currentRole, departmentRoles, refreshDepartmentData } = useContext(AuthContext);
  
  // State
  const [activeTab, setActiveTab] = useState('tasks');
  const [activeSubTab, setActiveSubTab] = useState('all-tasks');
  const [taskFilters, setTaskFilters] = useState(getEmptyFilters());
  const [historicalFilters, setHistoricalFilters] = useState(getEmptyFilters());
  const [showDepartmentModal, setShowDepartmentModal] = useState(false);

  // Custom hooks
  const {
    tasks,
    temporaryTasks,
    scheduledTasks,
    historicalTasks,
    allUsers,
    unavailableUsers,
    selectedDate,
    superAdminDepartments,
    loading,
    loadingTasks,
    loadingTemporary,
    loadingHistorical,
    loadingUsers,
    loadingUnavailable,
    loadTasks,
    loadTemporaryTasks,
    loadScheduledTasks,
    loadAllUsers,
    loadUnavailableUsers,
    loadHistoricalTasks,
    loadSuperAdminDepartments,
    handleDateChange,
    setTasks
  } = useDashboardData(currentRole);

  const {
    newTask,
    taskDetailsEdit,
    extractDayFromDate,
    getOneDayBefore,
    handleInputChange,
    handleCreateTask,
    resetTaskForm,
    handleTaskDetailsEdit,
    getTaskStats,
    setTaskDetailsEdit
  } = useTaskManagement(loadTasks, loadScheduledTasks);

  const {
    handleUserUpdate,
    handleUserRoleChange
  } = useUserManagement(loadAllUsers, loadSuperAdminDepartments);

  // Get tasks assigned to admin
  const getAdminTasks = () => {
    return (tasks || []).filter(task => task && task.assigned_to?.includes(user?.email));
  };

  // Get filtered tasks
  const filteredTasks = filterTasks(tasks, taskFilters);
  const filteredHistoricalTasks = filterTasks(historicalTasks, historicalFilters);

  // Get task statistics
  const stats = getTaskStats(tasks);

  // Calculate tab counts for header
  const tabCounts = {
    tasks: (tasks || []).length,
    temporary: (temporaryTasks || []).length,
    historical: (historicalTasks || []).length,
    users: Math.max(0, (allUsers || []).length - 1),
    unavailable: (unavailableUsers || []).length,
    departments: (superAdminDepartments || []).length
  };

  // Handle task edit completion
  const handleTaskEdit = () => {
    loadTasks(currentDepartment);
    loadScheduledTasks(currentDepartment);
  };

  // Handle task details edit
  const handleTaskDetailsEditComplete = () => {
    loadTasks(currentDepartment);
    setTaskDetailsEdit(false);
  };

  // Handle department modal
  const handleCloseDepartmentModal = () => {
    setShowDepartmentModal(false);
  };

  const handleCreateDepartment = () => {
    setShowDepartmentModal(true);
  };

  const handleDepartmentCreated = () => {
    loadAllUsers();
    loadSuperAdminDepartments();
    refreshDepartmentData();
  };

  return (
    <>
      <DashboardLayout
        title="SuperAdmin Dashboard"
        userInfo={{ role: currentRole || 'superadmin', name: user?.name || 'SuperAdministrator', email: user?.email }}
        tabCounts={tabCounts}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        loading={loading}
        loadingMessage="Loading dashboard data..."
      >
        <DashboardHeader
          user={user}
          currentDepartment={currentDepartment}
          stats={stats}
          title="Dashboard"
          showDepartmentSelect={true}
        />

        <DashboardTabs>
          {/* All Tasks Tab */}
          {activeTab === 'tasks' && (
            <TasksTab
              loadingTasks={loadingTasks}
              activeSubTab={activeSubTab}
              onSubTabChange={setActiveSubTab}
              filteredTasks={filteredTasks}
              yourTasks={filterTasks(getAdminTasks(), taskFilters)}
              scheduledTasks={scheduledTasks}
              taskFilters={taskFilters}
              onFiltersChange={setTaskFilters}
              onTaskEdit={handleTaskEdit}
              onTaskDetailsEdit={handleTaskDetailsEditComplete}
            />
          )}

          {/* Create Task Tab */}
          {activeTab === 'create' && (
            <CreateTaskTab
              newTask={newTask}
              onInputChange={handleInputChange}
              onSubmit={handleCreateTask}
              onReset={resetTaskForm}
              currentDepartment={currentDepartment}
              departmentRoles={departmentRoles}
              extractDayFromDate={extractDayFromDate}
              getOneDayBefore={getOneDayBefore}
            />
          )}

          {/* Temporary Tasks Tab */}
          {activeTab === 'temporary' && (
            <TemporaryTasksTab
              loadingTemporary={loadingTemporary}
              temporaryTasks={temporaryTasks}
              onTaskUpdate={() => loadTemporaryTasks(currentDepartment)}
            />
          )}

          {/* Historical Tasks Tab */}
          {activeTab === 'historical' && (
            <HistoricalTasksTab
              loadingHistorical={loadingHistorical}
              historicalTasks={historicalTasks}
              filteredHistoricalTasks={filteredHistoricalTasks}
              selectedDate={selectedDate}
              onDateChange={handleDateChange}
              historicalFilters={historicalFilters}
              onHistoricalFiltersChange={setHistoricalFilters}
              onTaskUpdate={() => loadHistoricalTasks(selectedDate)}
            />
          )}

          {/* User Management Tab */}
          {activeTab === 'users' && (
            <UserManagementTab
              loadingUsers={loadingUsers}
              allUsers={allUsers}
              onUserUpdate={handleUserUpdate}
              currentUserEmail={user.email}
              currentDepartment={currentDepartment}
              onUserRoleChange={handleUserRoleChange}
              showCreateDepartmentButton={true}
              onCreateDepartment={handleCreateDepartment}
              superAdminDepartments={superAdminDepartments}
              onDepartmentDeleted={handleDepartmentCreated}
              refreshDepartmentData={refreshDepartmentData}
            />
          )}

          {/* Unavailable Users Tab */}
          {activeTab === 'unavailable' && (
            <UnavailableUsersTab
              loadingUnavailable={loadingUnavailable}
              onUpdate={loadUnavailableUsers}
            />
          )}

          {/* Notifications Tab */}
          <NotificationsWrapper isActive={activeTab === 'notifications'} />
        </DashboardTabs>
      </DashboardLayout>

      {/* Department Management Modal */}
      <DepartmentManagementModal
        isOpen={showDepartmentModal}
        onClose={handleCloseDepartmentModal}
        onDepartmentCreated={handleDepartmentCreated}
        refreshDepartmentData={refreshDepartmentData}
      />
    </>
  );
};

export default DashboardSuperAdmin;
