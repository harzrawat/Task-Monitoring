import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Header from '../components/layout/Header';
import TaskTable from '../components/tasks/TaskTable';
import TemporaryTasksTable from '../components/tasks/TemporaryTasksTable';
import NotificationsWrapper from '../components/notifications/NotificationsWrapper';
import TaskFilters from '../components/tasks/TaskFilters';
import { DepartmentSelect } from '../components/common';
import { getUserTasks, getAllUserTemporaryTasks, getUserData } from '../services/api';
import { useRealTimeTaskList } from '../hooks/useRealTimeTaskUpdates';
import logger from '../utils/logger';

// Helper function for empty filters
const getEmptyFilters = () => ({
  status: '',
  exchange: '',
  user: ''
});

const DashboardUser = () => {
  const { user, currentDepartment, currentRole, departmentRoles } = useContext(AuthContext);
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState('your-tasks');
  const [yourTasks, setYourTasks] = useState([]);
  const [allTemporaryTasks, setAllTemporaryTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter state for your tasks tab
  const [yourTasksFilters, setYourTasksFilters] = useState(getEmptyFilters());
  const [error, setError] = useState('');

  useEffect(() => {
    loadInitialData();
  }, [user]);

  useEffect(() => {
    if (currentDepartment) {
      loadUserTasks();
    }
  }, [currentDepartment]);

  const loadInitialData = async () => {
    if (!user?.email) return;

    setLoading(true);
    setError('');

    try {
      // Load temporary tasks (not department-specific)
      const tempTasksResponse = await getAllUserTemporaryTasks();
      setAllTemporaryTasks(tempTasksResponse.data || tempTasksResponse || []);
    } catch (error) {
      logger.apiError('loadInitialData', error, {
        userId: user?.email,
        operation: 'getAllUserTemporaryTasks'
      });
      setError('Failed to load initial data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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

  // Real-time task updates - don't pass refresh function to avoid double loading
  // The onTaskUpdate callback in TaskTable component handles the refresh
  useRealTimeTaskList(yourTasks, setYourTasks);

  const refreshData = async () => {
    if (!user?.email) return;

    try {      
      const [tempTasksResponse] = await Promise.all([
        getAllUserTemporaryTasks()
      ]);

      setAllTemporaryTasks(tempTasksResponse.data || tempTasksResponse || []);
      
      // Refresh user tasks if department is selected
      if (currentDepartment) {
        await loadUserTasks();
      }
    } catch (error) {
      logger.apiError('refreshData', error, {
        userId: user?.email,
        department: currentDepartment,
        operation: 'refreshTasks'
      });
      setError('Failed to refresh tasks. Please try again.');
    }
  };

  // Apply filters to  tasks
  const filteredYourTasks = yourTasks.filter(task => {
    if (yourTasksFilters.status && task.status !== yourTasksFilters.status) return false;
    if (yourTasksFilters.exchange && task.exchange !== yourTasksFilters.exchange) return false;
    if (yourTasksFilters.user && !task.assigned_to?.some(user =>
      user.toLowerCase().includes(yourTasksFilters.user.toLowerCase())
    )) return false;
    return true;
  });

  // Filter temporary tasks
  const assignedByMeTasks = allTemporaryTasks.filter(task =>
    task.assigned_by === user?.email
  );
  const assignedToMeTasks = allTemporaryTasks.filter(task =>
    task.assigned_to === user?.email
  );

  // Calculating tab counts for header
  const tabCounts = {
    yourTasks: yourTasks.length,
    assignedByYou: assignedByMeTasks.length,
    assignedToYou: assignedToMeTasks.length
  };

  if (loading) {
    return (
      <>
        <Header
          title="User Dashboard"
          userInfo={{ role: currentRole || 'user', name: user?.name || 'User', email: user?.email }}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          tabCounts={tabCounts}
        />
        <div className="pt-40 min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading your tasks...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title="User Dashboard"
        userInfo={{ role: currentRole || 'user', name: user?.name || 'User', email: user?.email }}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        tabCounts={tabCounts}
      />
      <div className={`pt-40 min-h-screen ${colors.bg.gradient}`}>
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-6 lg:py-8">
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex">
                <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="ml-3">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Welcome Section with Department Selection */}
          {departmentRoles.length > 0 && (
            <div className="mb-6 sm:mb-8">
              <div className={`rounded-xl shadow-lg p-4 sm:p-6 border ${colors.bg.card} ${colors.border.primary}`}>
                <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-4 lg:gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <div>
                        <h1 className={`text-xl sm:text-2xl lg:text-3xl font-bold ${colors.text.primary}`}>
                          {(user?.name?.split(' ')[0] || 'User')}'s {currentDepartment} Dashboard
                        </h1>

                      </div>
                    </div>

                  </div>
                  
                  <div className="w-full lg:w-80 xl:w-96">

                      <DepartmentSelect
                        size="sm"
                        className="w-full"
                      />
                      {currentDepartment && (
                        <div className={`mt-2 text-xs ${colors.text.muted} flex items-center gap-1`}>
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          Current Department: {currentDepartment}
                        </div>
                      )}
                      {!currentDepartment && departmentRoles && departmentRoles.length === 0 && (
                        <div className={`mt-2 text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1`}>
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                          Ask Admins to assign you a department
                        </div>
                      )}
                    
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab Content */}
          <div className={`rounded-xl shadow-lg border ${colors.bg.card} ${colors.border.primary}`}>
            <div className="p-3 sm:p-6">
              {activeTab === 'your-tasks' && (
                <div>
                  <div className="mb-3 sm:mb-4">
                    <h2 className={`text-lg sm:text-xl font-semibold ${colors.text.primary}`}>
                      Your Tasks
                    </h2>
                  </div>

                  {departmentRoles.length === 0 ? (
                    <div className={`text-center py-12 ${colors.text.muted}`}>
                      <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                      <h3 className="text-lg font-medium mb-2">No Departments Available</h3>
                      <p>You are not assigned to any departments yet. Please contact your administrator.</p>
                    </div>
                  ) : !currentDepartment ? (
                    <div className={`text-center py-12 ${colors.text.muted}`}>
                      <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                          d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      <h3 className="text-lg font-medium mb-2">Select a Department</h3>
                      <p>Please select a department above to view your assigned tasks.</p>
                    </div>
                  ) : (
                    <>
                      {/* Your Tasks Filters */}
                      <TaskFilters
                        filters={yourTasksFilters}
                        onFiltersChange={setYourTasksFilters}
                        isAdmin={false}
                      />

                      <TaskTable
                        tasks={filteredYourTasks}
                        isAdmin={false}
                        onTaskUpdate={loadUserTasks} // Provide callback for task updates
                      />
                    </>
                  )}
                </div>
              )}

              {activeTab === 'assigned-by-you' && (
                <div>
                  <div className="mb-3 sm:mb-4">
                    <h2 className={`text-lg sm:text-xl font-semibold ${colors.text.primary}`}>
                      Tasks Assigned by You Temporarily
                    </h2>
                  </div>

                  <TemporaryTasksTable
                    tasks={assignedByMeTasks}
                    viewMode="assigned-by-me"
                    showActions={true}
                    onTaskUpdate={refreshData}
                    currentUserEmail={user?.email}
                  />
                </div>
              )}

              {activeTab === 'assigned-to-you' && (
                <div>
                  <div className="mb-3 sm:mb-4">
                    <h2 className={`text-lg sm:text-xl font-semibold ${colors.text.primary}`}>
                      Tasks Assigned to You Temporarily
                    </h2>
                  </div>

                  <TemporaryTasksTable
                    tasks={assignedToMeTasks}
                    viewMode="assigned-to-me"
                    showActions={false}
                    onTaskUpdate={refreshData}
                    currentUserEmail={user?.email}
                  />
                </div>
              )}

              {/* Notifications Tab */}
              <NotificationsWrapper isActive={activeTab === 'notifications'} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DashboardUser;
