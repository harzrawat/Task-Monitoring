import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { updateTemporaryAssignment } from '../../services/api';
import { convertLocalDateToGMT } from '../../utils/timezoneUtils';

const EditAssignmentModal = ({ task, onClose, onSuccess }) => {
  const { theme, colors } = useTheme();
  const [formData, setFormData] = useState({
    assignment_start_date: '',
    assignment_end_date: '',
    reason: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (task) {
      setFormData({
        assignment_start_date: task.assignment_start_date || '',
        assignment_end_date: task.assignment_end_date || '',
        reason: task.reason || ''
      });
    }
  }, [task]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate dates in local timezone first
    if (formData.assignment_start_date && formData.assignment_end_date) {
      const startDateLocal = new Date(formData.assignment_start_date + 'T00:00:00');
      const endDateLocal = new Date(formData.assignment_end_date + 'T00:00:00');
      
      if (startDateLocal > endDateLocal) {
        setError('Start date cannot be after end date');
        setLoading(false);
        return;
      }
    }

    try {
      // Convert local dates to GMT using utility function
      const startDateGMTString = convertLocalDateToGMT(formData.assignment_start_date);
      const endDateGMTString = convertLocalDateToGMT(formData.assignment_end_date);

      const submissionData = {
        task_id: task._id,
        assignment_start_date: startDateGMTString, // GMT date
        assignment_end_date: endDateGMTString,     // GMT date
        reason: formData.reason
      };
      

      await updateTemporaryAssignment(submissionData);
      onSuccess();
    } catch (error) {
      console.error('Error updating assignment:', error);
      setError(error.response?.data?.error || 'Failed to update assignment');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return dateString.split('T')[0]; // Extract YYYY-MM-DD part
  };

  return (
    <div className="fixed top-[100px] left-0 right-0 bottom-0 bg-white/10 backdrop-blur-3xl flex items-center justify-center z-50 p-4">
      <div className="bg-white/20 dark:bg-gray-900/40 backdrop-blur-xl rounded-xl shadow-2xl max-w-md w-full max-h-[80vh] overflow-y-auto border border-white/30 dark:border-gray-700/50">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/20 dark:border-gray-600/30">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Edit Assignment
            </h3>
            <button
              onClick={onClose}
              className="text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors duration-200"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="px-6 py-4">
          {/* Task Info */}
          <div className="mb-6">
            <h4 className={`font-medium ${colors.text.primary} mb-2`}>Task Details</h4>
            <div className={`p-3 ${colors.bg.secondary} rounded-lg`}>
              <p className={`font-medium ${colors.text.primary}`}>{task?.title}</p>
              <p className={`text-sm ${colors.text.secondary} mt-1`}>{task?.description}</p>
              <p className={`text-sm ${colors.text.secondary} mt-1`}>
                Assigned to: <span className={colors.text.primary}>{task?.assignee_name}</span>
              </p>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg">
              <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
            </div>
          )}

          {/* Assignment Period */}
          <div className="mb-4">
            <label className={`block text-sm font-medium ${colors.text.primary} mb-2`}>
              Assignment Period
            </label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={`block text-xs ${colors.text.secondary} mb-1`}>
                  Start Date
                </label>
                <input
                  type="date"
                  name="assignment_start_date"
                  value={formatDate(formData.assignment_start_date)}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border ${colors.border.primary} rounded-lg ${colors.bg.primary} ${colors.text.primary} focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                  required
                />
              </div>
              <div>
                <label className={`block text-xs ${colors.text.secondary} mb-1`}>
                  End Date
                </label>
                <input
                  type="date"
                  name="assignment_end_date"
                  value={formatDate(formData.assignment_end_date)}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border ${colors.border.primary} rounded-lg ${colors.bg.primary} ${colors.text.primary} focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                  required
                />
              </div>
            </div>
          </div>

          {/* Reason */}
          <div className="mb-6">
            <label className={`block text-sm font-medium ${colors.text.primary} mb-2`}>
              Reason for Assignment (Optional)
            </label>
            <textarea
              name="reason"
              value={formData.reason}
              onChange={handleInputChange}
              rows={3}
              className={`w-full px-3 py-2 border ${colors.border.primary} rounded-lg ${colors.bg.primary} ${colors.text.primary} focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
              placeholder="Enter reason for this temporary assignment..."
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 border ${colors.border.primary} rounded-lg ${colors.text.secondary} hover:${colors.bg.secondary} transition-colors duration-200`}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white rounded-lg transition-colors duration-200 flex items-center"
            >
              {loading && (
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              )}
              {loading ? 'Updating...' : 'Update Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditAssignmentModal;
