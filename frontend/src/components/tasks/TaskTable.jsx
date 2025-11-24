import React, { useState, useContext } from 'react';
import TaskCard from './TaskCard';
import EditTaskModal from '../modals/EditTaskModal';
import DeleteConfirmModal from '../modals/DeleteConfirmModal';
import LoadingSpinner from '../common/LoadingSpinner';
import { AuthContext } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { updateTaskStatus, adminUpdateTaskStatus, updateTemporaryTaskStatus } from '../../services/api';
import { convertGMTToLocalTime } from '../../utils/timezoneUtils';
import { useRealTimeTaskUpdates } from '../../hooks/useRealTimeTaskUpdates';
import { useRealTimeCommentList } from '../../hooks/useRealTimeCommentUpdates';
import logger from '../../utils/logger';

const TaskTable = ({ tasks, onTaskUpdate, onTaskEdit, isHistorical = false }) => {
  const { user, currentRole } = useContext(AuthContext);
  const { colors } = useTheme();
  const [expandedTaskId, setExpandedTaskId] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState({});

  const isAdmin = currentRole === 'admin' || currentRole === 'superadmin';

  // Real-time task updates - only for non-historical tasks
  const handleTaskStatusUpdate = React.useCallback((updateData) => {
    console.log('TaskTable received real-time update:', updateData);
    
    // Show a subtle notification for status changes
    if (updateData.changed_by !== user?.email) {
      // Only show notification if it's not the current user who made the change
      console.log(`Task "${updateData.title}" status changed to "${updateData.new_status}" by ${updateData.changed_by_name}`);
    }
    
    // Trigger parent component to refresh tasks
    if (onTaskUpdate) {
      try {
        onTaskUpdate();
      } catch (refreshError) {
        console.error('Error refreshing tasks after real-time update:', refreshError);
        // Don't show this error to the user since the update was received successfully
      }
    }
  }, [user?.email, onTaskUpdate]);

  // Only listen for real-time updates if this is not a historical task table AND onTaskUpdate is provided
  // If onTaskUpdate is null, it means the parent component handles real-time updates
  useRealTimeTaskUpdates(!isHistorical && onTaskUpdate ? handleTaskStatusUpdate : null, [handleTaskStatusUpdate]);

  // Listen for real-time comment updates
  const handleCommentUpdate = React.useCallback((updateData) => {
    console.log('TaskTable received real-time comment update:', updateData);
    
    // Show a subtle notification for comment additions
    if (updateData.added_by !== user?.email) {
      // Only show notification if it's not the current user who made the change
      console.log(`New comment on task "${updateData.title}" by ${updateData.added_by_name}`);
    }
    
    // Trigger parent component to refresh tasks
    if (onTaskUpdate) {
      try {
        onTaskUpdate();
      } catch (refreshError) {
        console.error('Error refreshing tasks after comment update:', refreshError);
        // Don't show this error to the user since the comment was added successfully
      }
    }
  }, [user?.email, onTaskUpdate]);

  useRealTimeCommentList(tasks, null, onTaskUpdate);

  // Z-index configuration for proper layering
  const zIndexConfig = {
    inactiveOverlay: 10,
    adminActions: 20,
    statusDropdown: 30,
    statusDropdownActive: 35,
    modal: 50
  };

  // Sort tasks by success_failure_window.end time
  const sortedTasks = React.useMemo(() => {
    const safeTasks = Array.isArray(tasks) ? tasks : [];
    return [...safeTasks].sort((a, b) => {
      const timeA = a.success_failure_window?.end || '23:59';
      const timeB = b.success_failure_window?.end || '23:59';

      // Convert time strings to comparable format (HH:MM -> HHMM)
      const numA = parseInt(timeA.replace(':', ''));
      const numB = parseInt(timeB.replace(':', ''));

      return numA - numB;
    });
  }, [tasks]);

  const handleRowClick = (taskId) => {
    setExpandedTaskId(expandedTaskId === taskId ? null : taskId);
  };

  const handleEditTask = (task, e) => {
    e.stopPropagation();
    setSelectedTask(task);
    setEditModalOpen(true);
  };

  const handleDeleteTask = (task, e) => {
    e.stopPropagation();
    setSelectedTask(task);
    setDeleteModalOpen(true);
  };

  const handleCloseModals = () => {
    setEditModalOpen(false);
    setDeleteModalOpen(false);
    setSelectedTask(null);
    if (selectedTask && expandedTaskId === selectedTask._id) {
      setExpandedTaskId(null);
    }
  };

  const handleStatusUpdate = async (task, newStatus) => {
    // Prevent status updates for historical tasks
    if (isHistorical) {
      logger.warn('Attempted to update status of historical task', null, {
        taskId: task._id,
        operation: 'updateTaskStatus'
      });
      return;
    }

    // Prevent status updates on inactive tasks for non-admin users only
    // Admins can always change status regardless of task activity
    if (!task.is_active && !isAdmin) {
      logger.warn('Non-admin user attempted to update inactive task status', null, {
        taskId: task._id,
        userId: user?.email,
        operation: 'updateTaskStatus'
      });
      return;
    }

    // Prevent multiple simultaneous updates for the same task
    if (updatingStatus[task._id]) return;

    setUpdatingStatus(prev => ({ ...prev, [task._id]: true }));

    try {
      if (task.task_type === 'temporary') {
        await updateTemporaryTaskStatus(task._id, newStatus);
      } else if (isAdmin) {
        // Handle regular task status update by admin
        await adminUpdateTaskStatus(task.task_id || task._id, newStatus);
      } else {
        // Handle regular task status update by user
        await updateTaskStatus(task.task_id || task._id, newStatus);
      }

      // For status updates, we don't need manual refresh since WebSocket handles it
      // Only call onTaskUpdate if it's provided and we're not using WebSocket updates
      if (onTaskUpdate && typeof onTaskUpdate === 'function' && !window.taskWebSocketEnabled) {
        try {
          onTaskUpdate();
        } catch (refreshError) {
          console.error('Error refreshing tasks after status update:', refreshError);
          // Don't show this error to the user since the status was updated successfully
        }
      }
      
      // Log successful status update
      logger.info('Task status updated successfully', null, {
        taskId: task._id,
        oldStatus: task.status,
        newStatus,
        operation: 'updateTaskStatus'
      });
      
    } catch (error) {
      // Log the error with context
      logger.apiError('updateTaskStatus', error, {
        taskId: task._id,
        oldStatus: task.status,
        newStatus,
        taskType: task.task_type
      });
      
    } finally {
      setUpdatingStatus(prev => ({ ...prev, [task._id]: false }));
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'missed':
        return 'bg-yellow-100 text-yellow-800';
      case 'pending':
        return 'bg-blue-100 text-blue-800';
      case 'debugging':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getExchange = (task) => {
    return task.exchange || 'N/A';
  };

  const formatAssignedUsers = (assignedTo) => {
    if (!assignedTo || assignedTo.length === 0) {
      return 'None';
    }

    if (assignedTo.length === 1) {
      return assignedTo[0];
    }

    if (assignedTo.length <= 3) {
      return assignedTo.join(', ');
    }

    return `${assignedTo.slice(0, 2).join(', ')} +${assignedTo.length - 2} more`;
  };

  const truncateText = (text, maxLength = 50) => {
    if (!text) return 'N/A';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  const formatTimeWindow = (window) => {
    if (!window || !window.start || !window.end) return 'N/A';
    
    // Convert GMT times to local times for display
    const localStart = convertGMTToLocalTime(window.start);
    const localEnd = convertGMTToLocalTime(window.end);
    
    return `${localStart} - ${localEnd}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  };

  if (tasks.length === 0) {
    return (
      <div className="text-center py-12">
        <svg className={`mx-auto h-12 w-12 ${colors.text.tertiary}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <h3 className={`mt-2 text-sm font-medium ${colors.text.primary}`}>No tasks found</h3>
        <p className={`mt-1 text-sm ${colors.text.secondary}`}>There are no tasks to display at this time.</p>
      </div>
    );
  }

  return (
    <div className={`${colors.bg.card} shadow-lg rounded-xl overflow-hidden ${colors.border.primary} border`}>
      {/* Table Header - Hidden on mobile */}
      <div className={`hidden lg:block ${colors.bg.tableHeader} px-6 py-4 ${colors.border.primary} border-b`}>
        <div className={`grid gap-4 text-xs font-semibold ${colors.text.secondary} uppercase tracking-wider ${
          isHistorical
            ? 'grid-cols-6'
            : isAdmin
              ? 'grid-cols-6'
              : 'grid-cols-5'
        }`}>
          <div className="flex items-center">
            <span>Title</span>
          </div>
          <div className="flex items-center">
            <span>Reference</span>
          </div>
          <div className="flex items-center">
            <span>Active Time</span>
          </div>
          <div className="flex items-center">
            <span>Exchange</span>
          </div>
          <div className="flex items-center">
            <span>Status</span>
          </div>
          {isHistorical && (
            <div className="flex items-center">
              <span>Date</span>
            </div>
          )}
          {isAdmin && !isHistorical && (
            <div className="flex items-center">
              <span>Admin Actions</span>
            </div>
          )}
        </div>
      </div>

      {/* Table Body */}
      <div className={`divide-y ${colors.border.table}`}>
        {sortedTasks.map((task) => (
          <React.Fragment key={task._id}>
            {/* Table Row */}
            <div
              className={`px-6 py-4 cursor-pointer transition-all duration-200 relative group ${
                task.is_active === false
                  ? `${colors.bg.tableRowHover} border-l-red-500 rounded-xl border-l-4`
                  : `${colors.bg.primary} hover:${colors.bg.tertiary}`
              } ${expandedTaskId === task._id
                ? `bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-400`
                : task.is_active !== false ? `hover:border-l-4 border-l-green-500 rounded-xl ` : ''
              }`}
              onClick={() => handleRowClick(task._id)}
              title={
                isHistorical
                  ? 'Click to view historical task details'
                  : task.is_active === false
                    ? 'Task is currently inactive'
                    : 'Click to expand task details'
              }
            >

              {/* Desktop Layout */}
              <div className={`hidden lg:grid gap-4 items-center ${
                isHistorical
                  ? 'grid-cols-6'
                  : isAdmin
                    ? 'grid-cols-6'
                    : 'grid-cols-5'
              }`}>
                {/* Title */}
                <div className={`text-sm font-medium ${colors.text.tableText}`}>
                  {truncateText(task.title, 30)}
                </div>

                {/* Reference */}
                <div className={`text-sm ${colors.text.secondary}`}>
                  {task.related_info ? (
                    <a
                      href={task.related_info}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Link
                    </a>
                  ) : (
                    'N/A'
                  )}
                </div>

                {/* Active Time */}
                <div className={`text-sm ${colors.text.secondary}`}>
                  {formatTimeWindow(task.success_failure_window)}
                </div>

                {/* Exchange */}
                <div className={`text-sm ${colors.text.secondary}`}>
                  {getExchange(task)}
                </div>

                {/* Status */}
                <div className="relative">
                  {isHistorical ? (
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(task.status)}`}>
                      {task.status}
                    </span>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <select
                        value={task.status}
                        onChange={(e) => {
                          e.stopPropagation();
                          handleStatusUpdate(task, e.target.value);
                        }}
                        disabled={updatingStatus[task._id] || (!task.is_active && !isAdmin)}
                        className={`text-xs font-semibold rounded px-2 py-1 border-0 cursor-pointer transition-colors relative ${
                          updatingStatus[task._id]
                            ? 'opacity-50 cursor-not-allowed'
                            : (!task.is_active && !isAdmin)
                              ? 'opacity-50 cursor-not-allowed'
                              : isAdmin && !task.is_active
                                ? 'hover:opacity-80 ring-2 ring-orange-400 ring-opacity-50'
                                : 'hover:opacity-80'
                        } ${getStatusColor(task.status)}`}
                        style={isAdmin && !task.is_active ? { zIndex: zIndexConfig.statusDropdownActive } : { zIndex: zIndexConfig.statusDropdown }}
                        title={
                          (!task.is_active && !isAdmin)
                            ? 'Task is inactive - status cannot be changed'
                            : isAdmin && !task.is_active
                              ? 'Admin override: Can change status even for inactive tasks'
                              : 'Click to change status'
                        }
                      >
                        <option value="pending">pending</option>
                        <option value="success">success</option>
                        <option value="failed">failed</option>
                        <option value="missed" hidden>missed</option>
                        <option value="debugging">debugging</option>
                      </select>
                      {updatingStatus[task._id] && (
                        <LoadingSpinner size="sm" color="theme" />
                      )}
                      {/* Admin Override Indicator */}
                      {isAdmin && !task.is_active && (
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full flex items-center justify-center">
                          <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Date for Historical View */}
                {isHistorical && (
                  <div className="text-sm flex flex-col space-y-1">
                    <div className={`${colors.text.secondary}`}>
                      {formatDate(task.date)}
                    </div>
                  </div>
                )}

                {/* Admin Actions */}
                {isAdmin && !isHistorical && (
                  <div className="text-sm flex items-center space-x-2 relative" style={{ zIndex: zIndexConfig.adminActions }}>
                    <button
                      className="text-purple-600 hover:text-purple-800 font-medium flex items-center space-x-1 relative"
                      onClick={(e) => handleEditTask(task, e)}
                      title="Edit task"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      <span>Edit</span>
                    </button>
                    <button
                      className="text-red-600 hover:text-red-800 font-medium flex items-center space-x-1 relative"
                      onClick={(e) => handleDeleteTask(task, e)}
                      title="Delete task"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      <span>Delete</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile Layout */}
              <div className="lg:hidden space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                      {isHistorical ? (
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(task.status)}`}>
                          {task.status}
                        </span>
                      ) : (
                        <>
                          <div className="relative">
                            <select
                              value={task.status}
                              onChange={(e) => {
                                e.stopPropagation();
                                handleStatusUpdate(task, e.target.value);
                              }}
                              disabled={updatingStatus[task._id] || (!task.is_active && !isAdmin)}
                              className={`text-xs font-semibold rounded px-2 py-1 border-0 cursor-pointer transition-colors relative ${
                                updatingStatus[task._id]
                                  ? 'opacity-50 cursor-not-allowed'
                                  : (!task.is_active && !isAdmin)
                                    ? 'opacity-50 cursor-not-allowed'
                                    : isAdmin && !task.is_active
                                      ? 'hover:opacity-80 ring-2 ring-orange-400 ring-opacity-50'
                                      : 'hover:opacity-80'
                              } ${getStatusColor(task.status)}`}
                              style={isAdmin && !task.is_active ? { zIndex: zIndexConfig.statusDropdownActive } : { zIndex: zIndexConfig.statusDropdown }}
                              title={
                                (!task.is_active && !isAdmin)
                                  ? 'Task is inactive - status cannot be changed'
                                  : isAdmin && !task.is_active
                                    ? 'Admin override: Can change status even for inactive tasks'
                                    : 'Click to change status'
                              }
                            >
                              <option value="pending">pending</option>
                              <option value="success">success</option>
                              <option value="failed">failed</option>
                              <option value="missed" hidden>missed</option>
                              <option value="debugging">debugging</option>
                            </select>
                            {/* Admin Override Indicator */}
                            {isAdmin && !task.is_active && (
                              <div className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full flex items-center justify-center">
                                <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                          </div>
                          {updatingStatus[task._id] && (
                            <LoadingSpinner size="sm" color="theme" />
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className={`text-sm font-medium ${colors.text.tableText}`}>{task.title}</h4>
                </div>
                <div className={`flex items-center justify-between text-xs ${colors.text.tertiary}`}>
                  <span>Time: {formatTimeWindow(task.success_failure_window)}</span>
                  <span>Reference: {task.related_info ? 'Available' : 'N/A'}</span>
                </div>
                <div className={`flex items-center justify-between text-xs ${colors.text.tertiary}`}>
                  <span>Exchange: {getExchange(task)}</span>
                  {isHistorical ? (
                    <span>Date: {formatDate(task.date)}</span>
                  ) : null}
                </div>

                {/* Admin Actions for Mobile */}
                {isAdmin && !isHistorical && (
                  <div className={`flex items-center justify-center space-x-4 pt-2 border-t ${colors.border.primary} relative`} style={{ zIndex: zIndexConfig.adminActions }}>
                    <button
                      className="text-purple-600 hover:text-purple-800 font-medium flex items-center space-x-1 text-sm relative"
                      onClick={(e) => handleEditTask(task, e)}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      <span>Edit</span>
                    </button>
                    <button
                      className="text-red-600 hover:text-red-800 font-medium flex items-center space-x-1 text-sm relative"
                      onClick={(e) => handleDeleteTask(task, e)}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      <span>Delete</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Expanded Task Card */}
            {expandedTaskId === task._id && (
              <div className={`${colors.bg.card} rounded-lg shadow-sm ${colors.border.primary} border p-4`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`text-lg font-semibold ${colors.text.primary}`}>
                    {isHistorical ? 'Historical Task Details' : 'Task Details'}
                  </h3>
                  <button
                    onClick={() => setExpandedTaskId(null)}
                    className={`${colors.text.tertiary} hover:${colors.text.secondary} transition-colors`}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <TaskCard
                  task={task}
                  onTaskUpdate={isHistorical ? undefined : () => {
                    try {
                      onTaskUpdate();
                    } catch (refreshError) {
                      console.error('Error refreshing tasks after task update:', refreshError);
                      // Don't show this error to the user since the task was updated successfully
                    }
                    // Keep the card expanded after update
                  }}
                  isHistorical={isHistorical}
                />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Table Footer */}
      <div className={`${colors.bg.tableHeader} px-6 py-4 ${colors.border.primary} border-t`}>
        <div className="flex items-center justify-between">
          <div className={`text-sm ${colors.text.secondary} font-medium`}>
            Total: {sortedTasks.length} task{sortedTasks.length !== 1 ? 's' : ''}
          </div>
          {sortedTasks.filter(t => t.is_active).length !== sortedTasks.length && (
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className={colors.text.secondary}>Active: {sortedTasks.filter(t => t.is_active).length}</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span className={colors.text.secondary}>Inactive: {sortedTasks.filter(t => !t.is_active).length}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Edit Task Modal */}
      <>
        <EditTaskModal
          task={selectedTask}
          isOpen={editModalOpen}
          onClose={handleCloseModals}
          onTaskUpdate={onTaskEdit || onTaskUpdate}
        />

        {/* Delete Confirmation Modal */}
        <DeleteConfirmModal
          task={selectedTask}
          isOpen={deleteModalOpen}
          onClose={handleCloseModals}
          onTaskDelete={onTaskUpdate}
        />
      </>
    </div>
  );
};

export default TaskTable;
