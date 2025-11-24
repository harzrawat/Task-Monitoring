import React, { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { assignTasksForUnavailableUser } from '../../services/api';

const BulkAssignTasksModal = ({ isOpen, onClose, onSuccess, selectedUser, availableUsers }) => {
  const { colors } = useTheme();
  const [assignedTo, setAssignedTo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!assignedTo) {
      setError('Please select a user to assign tasks to');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await assignTasksForUnavailableUser({
        user_email: selectedUser.user_email,
        assigned_to: assignedTo
      });

      onSuccess('Tasks assigned successfully');
      handleClose();
    } catch (error) {
      const errorMessage = error.response?.data?.msg || 'Failed to assign tasks';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setAssignedTo('');
    setError('');
    onClose();
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  };

  if (!isOpen || !selectedUser) return null;

  // Filter out the unavailable user from available users list
  const filteredUsers = availableUsers.filter(user => user.email !== selectedUser.user_email);

  return (
    <div className="fixed top-[100px] left-0 right-0 bottom-0 bg-white/10 backdrop-blur-3xl flex items-center justify-center z-50 p-4">
      <div className="bg-white/20 dark:bg-gray-900/40 backdrop-blur-xl rounded-xl shadow-2xl max-w-md w-full border border-white/30 dark:border-gray-700/50">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Assign Tasks
            </h3>
            <button
              onClick={handleClose}
              className={`${colors.text.tertiary} hover:${colors.text.secondary} transition-colors`}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* User Info */}
          <div className={`${colors.bg.secondary} rounded-lg p-4 mb-6`}>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className={`text-sm font-medium ${colors.text.primary}`}>User:</span>
                <span className={`text-sm ${colors.text.secondary}`}>{selectedUser.user_email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-sm font-medium ${colors.text.primary}`}>Period:</span>
                <span className={`text-sm ${colors.text.secondary}`}>
                  {formatDate(selectedUser.start_date)} - {formatDate(selectedUser.end_date)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-sm font-medium ${colors.text.primary}`}>Reason:</span>
                <span className={`text-sm ${colors.text.secondary}`}>{selectedUser.reason || 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-sm font-medium ${colors.text.primary}`}>Tasks to Assign:</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                  {selectedUser.task_count || 0} tasks
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Assign To */}
            <div>
              <label className={`block text-sm font-medium ${colors.text.primary} mb-2`}>
                Assign All Tasks To *
              </label>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent 
                ${colors.border.primary} ${colors.bg.card} ${colors.text.primary}`}
                required
              >
                <option value="">Select a user...</option>
                {filteredUsers.map(user => (
                  <option key={user.email} value={user.email}>
                    {user.name} ({user.email})
                  </option>
                ))}
              </select>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                <div className="flex">
                  <svg className="w-5 h-5 text-red-400 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
                </div>
              </div>
            )}

            {/* Buttons */}
            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={handleClose}
                className={`flex-1 px-4 py-2 border rounded-lg font-medium transition-colors 
                      ${colors.border.primary} ${colors.text.secondary} 
                      hover:bg-gray-50 dark:hover:bg-gray-700`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !assignedTo}
                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors
                      ${loading || !assignedTo ? 'opacity-50 cursor-not-allowed' : ''}
                      bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-700 
                      text-white`}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Assigning...
                  </div>
                ) : (
                  'Assign All Tasks'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BulkAssignTasksModal;
