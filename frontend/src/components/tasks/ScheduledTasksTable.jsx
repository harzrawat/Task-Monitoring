import React, { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { formatTimeForDisplay, formatDateForDisplay } from '../../utils/timezoneUtils';
import TaskCard from './TaskCard';
import Modal from '../common/Modal';
import EditTaskModal from '../modals/EditTaskModal';
import DeleteConfirmModal from '../modals/DeleteConfirmModal';

const ScheduledTasksTable = ({ tasks, onTaskUpdate, onTaskEdit }) => {
  const { colors } = useTheme();
  const [selectedTask, setSelectedTask] = useState(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [titleSearch, setTitleSearch] = useState('');

  const formatDays = (days) => {
    const dayMap = {
      'monday': 'Mon', 'tuesday': 'Tue', 'wednesday': 'Wed',
      'thursday': 'Thu', 'friday': 'Fri', 'saturday': 'Sat', 'sunday': 'Sun'
    };
    return (days || []).map(day => dayMap[day] || day).join(', ');
  };

  const handleTaskClick = (task) => {
    setSelectedTask(task);
    setShowTaskModal(true);
  };

  const handleCloseModal = () => {
    setShowTaskModal(false);
    setSelectedTask(null);
    setEditModalOpen(false);
    setDeleteModalOpen(false);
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

  // Filter tasks based on title search
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const filteredTasks = safeTasks.filter(task =>
    !titleSearch || task.title.toLowerCase().includes(titleSearch.toLowerCase())
  );

  if (filteredTasks.length === 0 && !titleSearch) {
    return (
      <div className={`${colors.bg.secondary} rounded-lg p-8 text-center`}>
        <div className="text-gray-400 mb-4">
          <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 className={`text-lg font-medium ${colors.text.primary} mb-2`}>
          No Scheduled Tasks
        </h3>
        <p className={colors.text.secondary}>
          All tasks are either active today or have been completed.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Title Search - Above table */}
      <div className="mb-4">
        <div className="flex items-center">
          <div className="flex-1">
            <input
              type="text"
              value={titleSearch}
              onChange={(e) => setTitleSearch(e.target.value)}
              placeholder="Search scheduled task titles..."
              className={`w-full text-sm border ${colors.border.primary} rounded-md px-3 py-2
                ${colors.bg.primary} ${colors.text.primary}
                focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors`}
            />
          </div>
          {titleSearch && (
            <button
              onClick={() => setTitleSearch('')}
              className="ml-2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Clear search"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* No results message when search returns empty */}
      {filteredTasks.length === 0 && titleSearch && (
        <div className={`${colors.bg.secondary} rounded-lg p-8 text-center mb-4`}>
          <div className="text-gray-400 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 className={`text-lg font-medium ${colors.text.primary} mb-2`}>
            No Tasks Found
          </h3>
          <p className={colors.text.secondary}>
            No scheduled tasks match your search for "{titleSearch}".
          </p>
        </div>
      )}

      {filteredTasks.length > 0 && (
        <div className={`${colors.bg.secondary} rounded-lg shadow overflow-hidden`}>
      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className={colors.bg.tertiary}>
            <tr>
              <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                Title
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                Exchange
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                Active Time
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                Repeat
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                Creation Date
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                Days Active
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody className={`${colors.bg.secondary} divide-y ${colors.border.primary}`}>
            {filteredTasks.map((task) => (
              <tr 
                key={task._id} 
                className={`${colors.bg.tableRowHover} transition-colors duration-200 cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/20`}
                onClick={() => handleTaskClick(task)}
              >
                <td className="px-6 py-4">
                  <div className={`text-sm font-medium ${colors.text.primary}`}>
                    {task.title}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className={`text-sm ${colors.text.primary}`}>
                    {task.exchange || 'N/A'}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className={`text-sm ${colors.text.primary}`}>
                    {task.success_failure_window?.start && task.success_failure_window?.end ? (
                      <>
                        {formatTimeForDisplay(task.success_failure_window.start)} - {formatTimeForDisplay(task.success_failure_window.end)}
                      </>
                    ) : (
                      'N/A'
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    task.repeat 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300' 
                      : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
                  }`}>
                    {task.repeat ? 'Yes' : 'No'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className={`text-sm ${colors.text.primary}`}>
                    {formatDateForDisplay(task.created_at)}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className={`text-sm ${colors.text.primary}`}>
                    {formatDays(task.days)}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex space-x-2">
                    <button
                      onClick={(e) => handleEditTask(task, e)}
                      className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={(e) => handleDeleteTask(task, e)}
                      className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden">
        {filteredTasks.map((task) => (
          <div 
            key={task._id} 
            className={`p-4 border-b ${colors.border.primary} last:border-b-0 cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors duration-200`}
            onClick={() => handleTaskClick(task)}
          >
            <div className="mb-2">
              <h3 className={`font-medium ${colors.text.primary}`}>{task.title}</h3>
              {task.description && (
                <p className={`text-sm ${colors.text.secondary} mt-1`}>{task.description}</p>
              )}
            </div>
            <div className="space-y-1 text-sm">
              <div>
                <span className={colors.text.secondary}>Exchange: </span>
                <span className={colors.text.primary}>{task.exchange || 'N/A'}</span>
              </div>
              <div>
                <span className={colors.text.secondary}>Active Time: </span>
                <span className={colors.text.primary}>
                  {task.success_failure_window?.start && task.success_failure_window?.end ? (
                    `${formatTimeForDisplay(task.success_failure_window.start)} - ${formatTimeForDisplay(task.success_failure_window.end)}`
                  ) : (
                    'N/A'
                  )}
                </span>
              </div>
              <div>
                <span className={colors.text.secondary}>Repeat: </span>
                <span className={colors.text.primary}>{task.repeat ? 'Yes' : 'No'}</span>
              </div>
              <div>
                <span className={colors.text.secondary}>Created: </span>
                <span className={colors.text.primary}>{new Date(task.created_at).toLocaleDateString()}</span>
              </div>
              <div>
                <span className={colors.text.secondary}>Days: </span>
                <span className={colors.text.primary}>{formatDays(task.days)}</span>
              </div>
            </div>
            <div className="flex space-x-4 mt-3">
              <button 
                onClick={(e) => handleEditTask(task, e)}
                className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
              >
                Edit
              </button>
              <button 
                onClick={(e) => handleDeleteTask(task, e)}
                className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 text-sm font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Task Detail Modal */}
      {showTaskModal && selectedTask && (
        <Modal isOpen={showTaskModal} onClose={handleCloseModal} title={selectedTask.title}>
          <TaskCard 
            task={{
              ...selectedTask,
              task_type: 'scheduled', // Marking as scheduled to hide temporary assignment
              is_active: false // Scheduled tasks are not active
            }}
            onTaskUpdate={() => {
              if (onTaskUpdate) {
                try {
                  onTaskUpdate();
                } catch (refreshError) {
                  console.error('Error refreshing tasks after task update:', refreshError);
                  // Don't show this error to the user since the task was updated successfully
                }
              }
              handleCloseModal();
            }}
            isHistorical={false}
          />
        </Modal>
      )}

      {/* Edit Task Modal */}
      <>
        <EditTaskModal
          task={selectedTask}
          isOpen={editModalOpen}
          onClose={handleCloseModal}
          onTaskUpdate={onTaskEdit || onTaskUpdate}
        />

        {/* Delete Confirmation Modal */}
        <DeleteConfirmModal
          task={selectedTask}
          isOpen={deleteModalOpen}
          onClose={handleCloseModal}
          onTaskDelete={onTaskUpdate}
        />
      </>
        </div>
      )}
    </div>
  );
};

export default ScheduledTasksTable;
