import React, { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import EditAssignmentModal from '../modals/EditAssignmentModal';
import { deleteTemporaryAssignment } from '../../services/api';
import { formatDateForDisplay } from '../../utils/timezoneUtils';

const TemporaryTasksTable = ({ tasks, viewMode, showActions = false, onTaskUpdate, currentUserEmail }) => {
  const { colors } = useTheme();
  const [editingTask, setEditingTask] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  // Sort tasks by assignment start date (most recent first)
  const sortedTasks = React.useMemo(() => {
    return [...tasks].sort((a, b) => {
      const dateA = a.assignment_start_date ? new Date(a.assignment_start_date) : new Date(0);
      const dateB = b.assignment_start_date ? new Date(b.assignment_start_date) : new Date(0);
      
      // Check for invalid dates
      if (isNaN(dateA.getTime())) return 1;
      if (isNaN(dateB.getTime())) return -1;
      
      return dateB - dateA;
    });
  }, [tasks]);


  const handleEdit = (task) => {
    setEditingTask(task);
    setShowEditModal(true);
  };

  const handleDelete = async (taskId) => {
    if (window.confirm('Are you sure you want to unassign this task? This action cannot be undone.')) {
      try {
        await deleteTemporaryAssignment(taskId);
        onTaskUpdate();
      } catch (error) {
        alert('Failed to delete assignment');
      }
    }
  };

  const handleEditSuccess = () => {
    setShowEditModal(false);
    setEditingTask(null);
    onTaskUpdate();
  };

  // Use the centralized utility function for date formatting
  const formatDate = formatDateForDisplay;

  const getEmptyStateMessage = () => {
    let message1;

    if (viewMode === 'assigned-by-me') {
      message1 = "You haven't assigned any tasks temporarily to other users yet.";
    } else if (viewMode === 'admin-view') {
      message1 = 'No tasks have been temporarily assigned by any user/admin.';
    } else if(viewMode==='assigned-to-me') {
      message1 = 'No tasks have been temporarily assigned to you yet.';
    }else{
    message1 = 'No tasks have been temporarily assigned yet.'}

    return {
      title: 'No Temporary Assignments',
      message: message1
    };
  };


  if (tasks.length === 0) {
    const emptyState = getEmptyStateMessage();
    return (
      <div className={`${colors.bg.secondary} rounded-lg p-8 text-center`}>
        <div className="text-gray-400 mb-4">
          <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <h3 className={`text-lg font-medium ${colors.text.primary} mb-2`}>
          {emptyState.title}
        </h3>
        <p className={colors.text.secondary}>
          {emptyState.message}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className={`${colors.bg.secondary} rounded-lg shadow overflow-hidden`}>
        {/* Desktop Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className={colors.bg.tertiary}>
              <tr>
                <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                  Task
                </th>
                {viewMode === 'admin-view' ? (
                  <>
                    <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                      Assigned To
                    </th>
                    <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                      Assigned By
                    </th>
                  </>
                ) : (
                  <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                    {viewMode === 'assigned-by-me' ? 'Assigned To' : 'Assigned By'}
                  </th>
                )}
                <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                  Assignment Period
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                  Department
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                  Reason
                </th>
                {showActions && (
                  <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className={`${colors.bg.secondary} divide-y ${colors.border.primary}`}>
              {sortedTasks.map((task) => (
                <tr key={task._id} className={`${colors.bg.tableRowHover} transition-colors duration-200`}>
                  <td className="px-6 py-4">
                    <div>
                      <div className={`text-sm font-medium ${colors.text.primary}`}>
                        {task.title}
                      </div>
                    </div>
                  </td>
                  {viewMode === 'admin-view' ? (
                    <>
                      <td className="px-6 py-4">
                        <div className={`text-sm ${colors.text.primary}`}>
                          {task.assignee_name}
                        </div>
                        <div className={`text-xs ${colors.text.secondary}`}>
                          {task.assigned_to}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className={`text-sm ${colors.text.primary}`}>
                          {task.assigner_name}
                        </div>
                        <div className={`text-xs ${colors.text.secondary}`}>
                          {task.assigned_by}
                        </div>
                      </td>
                    </>
                  ) : (
                    <td className="px-6 py-4">
                      <div className={`text-sm ${colors.text.primary}`}>
                        {viewMode === 'assigned-by-me' ? task.assignee_name : task.assigner_name}
                      </div>
                      <div className={`text-xs ${colors.text.secondary}`}>
                        {viewMode === 'assigned-by-me' ? task.assigned_to : task.assigned_by}
                      </div>
                    </td>
                  )}
                  <td className="px-6 py-4">
                    <div className={`text-sm ${colors.text.primary}`}>
                      {formatDate(task.assignment_start_date)} - {formatDate(task.assignment_end_date)}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className={`text-sm ${colors.text.primary}`}>
                      {task.department || 'N/A'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div
                      className={`text-sm ${colors.text.secondary} max-w-xs truncate cursor-help`}
                      title={task.reason || 'No reason provided'}
                    >
                      {task.reason || 'No reason provided'}
                    </div>
                  </td>
                  {showActions && (
                    <td className="px-6 py-4">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(task)}
                          className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(task._id)}
                          className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 text-sm font-medium"
                        >
                          Unassign
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="lg:hidden">
          {sortedTasks.map((task) => (
            <div key={task._id} className={`p-4 border-b ${colors.border.primary} last:border-b-0`}>
              <div className="flex justify-between items-start mb-2">
                <h3 className={`font-medium ${colors.text.primary}`}>{task.title}</h3>
                <span className="px-2 py-1 text-xs font-medium rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                  Temporary
                </span>
              </div>
              <div className="space-y-1 text-sm">
                {viewMode === 'admin-view' ? (
                  <>
                    <div>
                      <span className={colors.text.secondary}>Assigned to: </span>
                      <span className={colors.text.primary}>{task.assigned_to}</span>
                    </div>
                    <div>
                      <span className={colors.text.secondary}>Assigned by: </span>
                      <span className={colors.text.primary}>{task.assigned_by}</span>
                    </div>
                  </>
                ) : (
                  <div>
                    <span className={colors.text.secondary}>
                      {viewMode === 'assigned-by-me' ? 'Assigned to: ' : 'Assigned by: '}
                    </span>
                    <span className={colors.text.primary}>
                      {viewMode === 'assigned-by-me' ? task.assigned_to : task.assigned_by}
                    </span>
                  </div>
                )}
                <div>
                  <span className={colors.text.secondary}>Period: </span>
                  <span className={colors.text.primary}>
                    {formatDate(task.assignment_start_date)} - {formatDate(task.assignment_end_date)}
                  </span>
                </div>
                <div>
                  <span className={colors.text.secondary}>Department: </span>
                  <span className={colors.text.primary}>{task.department || 'N/A'}</span>
                </div>
                {task.reason && (
                  <div>
                    <span className={colors.text.secondary}>Reason: </span>
                    <span className={colors.text.primary}>{task.reason}</span>
                  </div>
                )}
              </div>
              {showActions && (
                <div className="flex space-x-4 mt-3">
                  <button
                    onClick={() => handleEdit(task)}
                    className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(task._id)}
                    className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 text-sm font-medium"
                  >
                    Unassign
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Edit Assignment Modal */}
      {showEditModal && editingTask && (
        <EditAssignmentModal
          task={editingTask}
          onClose={() => setShowEditModal(false)}
          onSuccess={handleEditSuccess}
        />
      )}
    </>
  );
};

export default TemporaryTasksTable;
