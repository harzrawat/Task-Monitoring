import React, { useState, useEffect, useContext } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { AuthContext } from '../../context/AuthContext';
import TaskTable from './TaskTable';
import TemporaryTasksTable from './TemporaryTasksTable';
import TaskFilters from './TaskFilters';
import { getUserTasks, getAllUserTemporaryTasks } from '../../services/api';
import { filterTasks, getEmptyFilters } from '../../utils/taskFilters';

const TabbedTaskDashboard = ({ user }) => {
  const { theme, colors } = useTheme();
  const { currentDepartment } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('your-tasks');
  const [yourTasks, setYourTasks] = useState([]);
  const [allTemporaryTasks, setAllTemporaryTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter states for each tab
  const [yourTasksFilters, setYourTasksFilters] = useState(getEmptyFilters());
  const [assignedByMeFilters, setAssignedByMeFilters] = useState(getEmptyFilters());
  const [assignedToMeFilters, setAssignedToMeFilters] = useState(getEmptyFilters());
  const [error, setError] = useState('');

  const loadYourTasks = async () => {
    try {
      const response = await getUserTasks();
      setYourTasks(response.data);
    } catch (error) {
      console.error('Error loading your tasks:', error);
      setError('Failed to load your tasks');
    }
  };

  const loadTemporaryTasks = async () => {
    try {
      const response = await getAllUserTemporaryTasks(currentDepartment);
      setAllTemporaryTasks(response.data);
    } catch (error) {
      console.error('Error loading temporary tasks:', error);
      setError('Failed to load temporary tasks');
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([loadYourTasks(), loadTemporaryTasks()]);
      setLoading(false);
    };
    loadData();
  }, [currentDepartment]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  };

  const refreshData = () => {
    loadYourTasks();
    loadTemporaryTasks();
  };

  // Get filtered tasks for each tab
  const filteredYourTasks = filterTasks(yourTasks, yourTasksFilters);

  // Filter temporary tasks by user role
  const assignedByMeTasks = allTemporaryTasks.filter(task => task.assigned_by === user?.email);
  const assignedToMeTasks = allTemporaryTasks.filter(task => task.assigned_to === user?.email);

  const filteredAssignedByMeTasks = filterTasks(assignedByMeTasks, assignedByMeFilters);
  const filteredAssignedToMeTasks = filterTasks(assignedToMeTasks, assignedToMeFilters);

  if (loading) {
    return (
      <div className={`min-h-screen ${colors.bg.primary} flex items-center justify-center`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className={colors.text.secondary}>Loading tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${colors.bg.primary} transition-colors duration-200`}>
      <div className="container mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-6 lg:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className={`text-xl sm:text-2xl lg:text-3xl font-bold ${colors.text.primary} mb-1 sm:mb-2`}>
            Welcome, {user?.name || 'User'}!
          </h1>
          <p className={`${colors.text.secondary} text-sm sm:text-base`}>
            Manage your tasks and temporary assignments
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg">
            <p className="text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="mb-6">
          <div className={`border-b ${colors.border.primary}`}>
            <nav className="-mb-px flex flex-wrap gap-2 sm:gap-4 lg:gap-8 overflow-x-auto scrollbar-thin">
              <button
                onClick={() => handleTabChange('your-tasks')}
                className={`py-2 sm:py-3 px-2 sm:px-1 border-b-2 font-medium text-xs sm:text-sm transition-colors duration-200 whitespace-nowrap ${
                  activeTab === 'your-tasks'
                    ? `border-blue-500 ${colors.text.primary}`
                    : `border-transparent ${colors.text.secondary} hover:${colors.text.primary} hover:border-gray-300`
                }`}
              >
                <span className="hidden sm:inline">Your Tasks</span>
                <span className="sm:hidden">Tasks</span>
                {yourTasks.length > 0 && (
                  <span className="ml-1 sm:ml-2 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-medium px-1.5 sm:px-2.5 py-0.5 rounded-full">
                    {yourTasks.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => handleTabChange('assigned-by-you')}
                className={`py-2 sm:py-3 px-2 sm:px-1 border-b-2 font-medium text-xs sm:text-sm transition-colors duration-200 whitespace-nowrap ${
                  activeTab === 'assigned-by-you'
                    ? `border-blue-500 ${colors.text.primary}`
                    : `border-transparent ${colors.text.secondary} hover:${colors.text.primary} hover:border-gray-300`
                }`}
              >
                <span className="hidden sm:inline">Assigned by You Temporarily</span>
                <span className="sm:hidden">By You</span>
                {assignedByMeTasks.length > 0 && (
                  <span className="ml-1 sm:ml-2 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 text-xs font-medium px-1.5 sm:px-2.5 py-0.5 rounded-full">
                    {assignedByMeTasks.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => handleTabChange('assigned-to-you')}
                className={`py-2 sm:py-3 px-2 sm:px-1 border-b-2 font-medium text-xs sm:text-sm transition-colors duration-200 whitespace-nowrap ${
                  activeTab === 'assigned-to-you'
                    ? `border-blue-500 ${colors.text.primary}`
                    : `border-transparent ${colors.text.secondary} hover:${colors.text.primary} hover:border-gray-300`
                }`}
              >
                <span className="hidden sm:inline">Assigned to You Temporarily</span>
                <span className="sm:hidden">To You</span>
                {assignedToMeTasks.length > 0 && (
                  <span className="ml-1 sm:ml-2 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 text-xs font-medium px-1.5 sm:px-2.5 py-0.5 rounded-full">
                    {assignedToMeTasks.length}
                  </span>
                )}
              </button>
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === 'your-tasks' && (
            <div>
              <div className="mb-3 sm:mb-4">
                <h2 className={`text-lg sm:text-xl font-semibold ${colors.text.primary}`}>
                  Your Tasks
                </h2>
              </div>

              {/* Your Tasks Filters */}
              <TaskFilters
                filters={yourTasksFilters}
                onFiltersChange={setYourTasksFilters}
                isAdmin={false}
              />

              <TaskTable
                tasks={filteredYourTasks}
                isAdmin={false}
                onTaskUpdate={refreshData}
              />
            </div>
          )}

          {activeTab === 'assigned-by-you' && (
            <div>
              <div className="mb-3 sm:mb-4">
                <h2 className={`text-lg sm:text-xl font-semibold ${colors.text.primary}`}>
                  Tasks Assigned by You Temporarily
                </h2>
              </div>

              {/* Assigned by Me Filters */}
              <TaskFilters
                filters={assignedByMeFilters}
                onFiltersChange={setAssignedByMeFilters}
                isAdmin={false}
              />

              <TemporaryTasksTable
                tasks={filteredAssignedByMeTasks}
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

              {/* Assigned to Me Filters */}
              <TaskFilters
                filters={assignedToMeFilters}
                onFiltersChange={setAssignedToMeFilters}
                isAdmin={false}
              />

              <TemporaryTasksTable
                tasks={filteredAssignedToMeTasks}
                viewMode="assigned-to-me"
                showActions={false}
                onTaskUpdate={refreshData}
                currentUserEmail={user?.email}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TabbedTaskDashboard;
