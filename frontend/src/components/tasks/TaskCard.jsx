import React, { useState, useContext } from 'react';
import { addTaskComment, adminAddComment } from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import AssignTaskModal from '../modals/AssignTaskModal';
import { convertGMTToLocalTime, formatDateTimeForDisplay } from '../../utils/timezoneUtils';


const TaskCard = ({ task, onTaskUpdate, isHistorical = false }) => {
  const { user, currentRole } = useContext(AuthContext);
  const { colors } = useTheme();
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  const isAdmin = currentRole === 'admin' || currentRole === 'superadmin';
  const isActive = task.is_active !== false; // Default to true if not specified

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      if (isAdmin) {
        await adminAddComment(task.task_id || task._id, newComment);
      } else {
        await addTaskComment(task.task_id || task._id, newComment);
      }
      setNewComment('');
      alert('Comment added successfully');
      
      // Comment addition is now handled via WebSocket - no manual refresh needed
      // The comment will appear in real-time for all connected users
    } catch (error) {
      console.error('Error adding comment:', error);
      const errorMsg = error.response?.data?.msg || 'Failed to add comment';
      alert(errorMsg);
    }
  };

  const formatDate = (utcString) => {
    if (!utcString) return 'N/A';

    const date = new Date(utcString);
    
    return date.toLocaleString(); // Local time + date as per user's browser settings
  };

  const formatTimeWindow = (window) => {
    if (!window || !window.start || !window.end) return 'N/A';
    
    // Convert GMT times to local times for display
    const localStart = convertGMTToLocalTime(window.start);
    const localEnd = convertGMTToLocalTime(window.end);
    
    return `${localStart} - ${localEnd}`;
  };

  // Use the centralized utility function for assignment date formatting
  const formatAssignmentDate = formatDateTimeForDisplay;

  const formatAssignedUsers = (assignedTo) => {
    if (!assignedTo || assignedTo.length === 0) {
      return 'None';
    }

    // For task cards, we can show more users since we have more space
    if (assignedTo.length <= 5) {
      return assignedTo.join(', ');
    }

    return `${assignedTo.slice(0, 3).join(', ')} and ${assignedTo.length - 3} more`;
  };

  return (
    <div
      className={`${colors.bg.primary} p-4 rounded-lg shadow border relative transition-all duration-200 hover:shadow-md`}
      onMouseEnter={() => !isActive && setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      {/* Inactive Task Tooltip */}
      {!isActive && showTooltip && (
        <div className="absolute top-2 right-2 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-800 text-xs px-2 py-1 rounded z-10">
          Inactive now
        </div>
      )}

      {/* Task Header */}
      <div className="mb-3">
        <h3 className={`font-semibold text-lg ${colors.text.primary}`}>
          {task.title}
          {!isActive && <span className="ml-2 text-xs text-red-500">(Inactive)</span>}
          {isHistorical && (
            <span className="ml-2 inline-flex items-center px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200 rounded-full">
              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Historical
            </span>
          )}
        </h3>
        {isHistorical && task.date && (
          <p className={`text-sm ${colors.text.secondary} mt-1`}>
            Task Date: {formatDate(task.date)}
          </p>
        )}
      </div>

      {/* Task Details */}
      <div className={`space-y-3 text-sm ${colors.text.muted} mb-4`}>
        {/* Description Section */}
        <div className="space-y-1">
          <span className="font-medium text-xs">Description:</span>
          <p className={`${colors.text.primary} text-sm whitespace-pre-wrap`}>
            {task.description || 'No description provided'}
          </p>
        </div>

        {/* Department Section */}
        {task.department && (
          <div className="space-y-1">
            <span className="font-medium text-xs">Department:</span>
            <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300`}>
              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              {task.department}
            </div>
          </div>
        )}

        {/* Assigned To Section */}
        <div className="space-y-2">
          <span className="font-medium text-xs">Assigned to:</span>
          <div className="space-y-1">
            {task.assigned_to && task.assigned_to.length > 0 ? (
              task.assigned_to.map((email, index) => (
                <div key={index} className={`inline-block mr-2 mb-1`}>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${colors.bg.tertiary} ${colors.text.secondary} border ${colors.border.primary}`}>
                    {email}
                  </span>
                </div>
              ))
            ) : (
              <span className={`text-xs ${colors.text.tertiary}`}>None assigned</span>
            )}
          </div>
        </div>

        {/* Reference Link (if available) */}
        {task.related_info && (
          <div className="text-xs">
            <span className="font-medium">Reference:</span>
            <a
              href={task.related_info}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 underline"
            >
              View Link
            </a>
          </div>
        )}
      </div>


      {/* Assign Task Button - Only for regular tasks and non-admin users and not historical and not scheduled */}
      {task.task_type !== 'temporary' && task.task_type !== 'scheduled' && !isAdmin && !isHistorical && (
        <div className="border-t pt-3 mb-4">
          <button
            onClick={() => setAssignModalOpen(true)}
            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center justify-center space-x-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Assign Temporarily</span>
          </button>
        </div>
      )}

      {/* Temporary Task Info */}
      {task.task_type === 'temporary' && (
        <div className="border-t pt-3 mb-4">
          <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3">
            <div className="flex items-center space-x-2 mb-2">
              <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm font-medium text-orange-800 dark:text-orange-300">Temporary Assignment</span>
            </div>
            <div className="text-xs text-orange-700 dark:text-orange-400 space-y-1">
              <div>From: {formatAssignmentDate(task.assignment_start_date)}</div>
              <div>To: {formatAssignmentDate(task.assignment_end_date)}</div>
              <div>Assigned by: {task.assigned_by}</div>
              {task.reason && <div>Reason: {task.reason}</div>}
            </div>
          </div>
        </div>
      )}

      {/* Comments Section */}
      <div className={`border-t pt-3 ${colors.border.primary}`}>
        <button
          onClick={() => setShowComments(!showComments)}
          className="text-sm text-blue-500 hover:underline mb-2"
        >
          {showComments ? 'Hide' : 'Show'} Comments ({task.comments?.length || 0})
        </button>

        {showComments && (
          <div className="space-y-3">
            {/* Existing Comments */}
            {task.comments && task.comments.length > 0 && (
              <div className="space-y-2">
                <p className={`text-xs font-medium ${colors.text.secondary}`}>Comments ({task.comments.length}):</p>
                <div className={`max-h-24 overflow-y-auto border rounded ${colors.border.primary} ${colors.bg.tertiary} p-2 task-scroll-container`}>
                  <div className="space-y-2">
                    {task.comments.map((comment, index) => (
                      <div key={index} className={`${colors.bg.primary} p-2 rounded text-sm border-l-2 border-blue-200`}>
                        <p className={colors.text.primary}>{comment.text}</p>
                        <p className={`text-xs ${colors.text.muted} mt-1`}>
                          By {comment.email || comment.user_id} • {formatDate(comment.timestamp)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Add Comment Form - Only for non-historical tasks */}
            {!isHistorical && (
              <form onSubmit={handleAddComment} className="space-y-2">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment..."
                  className={`w-full border rounded px-2 py-1 text-sm ${colors.border.primary} ${colors.bg.primary} ${colors.text.primary} placeholder-gray-400 dark:placeholder-gray-500 ${colors.interactive.focus}`}
                  rows="2"
                />
                <button
                  type="submit"
                  className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
                >
                  Add Comment
                </button>
              </form>
            )}

            {/* Historical task notice */}
            {isHistorical && (
              <div className={`text-xs ${colors.text.tertiary} italic mt-2`}>
                Historical task - comments are read-only
              </div>
            )}
          </div>
        )}
      </div>

      {/* Status Trail */}
      {task.status_trail && task.status_trail.length > 0 && (
        <div className={`border-t pt-3 mt-3 ${colors.border.primary}`}>
          <p className={`text-xs font-medium ${colors.text.secondary} mb-2`}>Status History ({task.status_trail.length}):</p>
          <div className={`max-h-20 overflow-y-auto border rounded ${colors.border.primary} ${colors.bg.tertiary} p-2 task-scroll-container`}>
            <div className="space-y-1">
              {task.status_trail.map((entry, index) => (
                <div key={index} className={`text-xs ${colors.bg.primary} p-2 rounded border-l-2 border-gray-200 dark:border-gray-600`}>
                  <span className={`font-medium px-1 py-0.5 rounded text-white text-xs ${
                    entry.status === 'success' ? 'bg-green-500' :
                    entry.status === 'failed' ? 'bg-red-500' :
                    entry.status === 'missed' ? 'bg-yellow-500' :
                    entry.status === 'debugging' ? 'bg-orange-500' :
                    'bg-blue-500'
                  }`}>
                    {entry.status.toUpperCase()}
                  </span>
                  <span className={`${colors.text.secondary} ml-2`}>
                    by {entry.email || entry.user_id} • {formatDate(entry.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Assign Task Modal */}
      <AssignTaskModal
        task={task}
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        onTaskAssigned={() => {
          setAssignModalOpen(false);
          // Task assignment should trigger a refresh since it's not a WebSocket event
          if (onTaskUpdate) {
            try {
              onTaskUpdate();
            } catch (refreshError) {
              console.error('Error refreshing tasks after task assignment:', refreshError);
              // Don't show this error to the user since the task was assigned successfully
            }
          }
        }}
      />
    </div>
  );
};

export default TaskCard;