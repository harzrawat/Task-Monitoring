import React, { useState, useEffect, useContext } from 'react';
import { updateTask, getUsersForAssignment } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import { AuthContext } from '../../context/AuthContext';
import UserMultiSelect from '../users/UserMultiSelect';
import ExchangeSelect from '../common/ExchangeSelect';
import { convertLocalTimeToGMT, convertGMTToLocalTime, getTimezoneInfo } from '../../utils/timezoneUtils';
import logger from '../../utils/logger';


const EditTaskModal = ({ task, isOpen, onClose, onTaskUpdate }) => {
  const { colors } = useTheme();
  const { currentDepartment } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    task_id: '',
    title: '',
    description: '',
    related_info: '',
    exchange: '',
    assigned_to: [],
    success_failure_window: {
      start: '',
      end: ''
    },
    days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
    repeat: true
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
  if (task && isOpen) {
    setFormData({
      task_id: task.task_id || '',
      title: task.title || '',
      description: task.description || '',
      related_info: task.related_info || '',
      exchange: task.exchange || '',
      assigned_to: task.assigned_to || [],
      success_failure_window: {
        // Convert GMT times back to local for editing
        start: convertGMTToLocalTime(task.success_failure_window?.start || ''),
        end: convertGMTToLocalTime(task.success_failure_window?.end || '')
      },
      days: task.days,
      repeat: task.repeat
    });
    setError('');
  }
}, [task, isOpen]);

  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Validate required fields
      const updateDataWithGMT = {
        ...formData,
        success_failure_window: {
          // Convert local times to GMT before sending
          start: convertLocalTimeToGMT(formData.success_failure_window.start),
          end: convertLocalTimeToGMT(formData.success_failure_window.end)
        },
        timezone_info: getTimezoneInfo()
      };

      if (!formData.title || !formData.description || !formData.success_failure_window.start || !formData.success_failure_window.end ||formData.assigned_to.length === 0) {
        setError('Please fill in all required fields');
        setIsLoading(false);
        return;
      }

      await updateTask(task.task_id, updateDataWithGMT);
      
      // Call onTaskUpdate only if it's provided and is a function
      if (onTaskUpdate && typeof onTaskUpdate === 'function') {
        try {
          onTaskUpdate();
        } catch (refreshError) {
          console.error('Error refreshing tasks after task update:', refreshError);
          // Don't show this error to the user since the task was updated successfully
        }
      }
      
      onClose();
      
      // Log successful update
      logger.info('Task updated successfully', null, {
        taskId: task.task_id,
        operation: 'updateTask'
      });
      
    } catch (error) {
      // Log the error with context
      logger.apiError('updateTask', error, {
        taskId: task.task_id,
        formData: updateDataWithGMT
      });
      
      const errorMessage = error.response?.data?.error || error.response?.data?.msg || error.message || 'Failed to update task';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
<div className="fixed top-[100px] left-0 right-0 bottom-0  bg-white/10 backdrop-blur-3xl flex items-center justify-center z-50 p-4 ">
      <div className="bg-white/20 dark:bg-gray-900/40 backdrop-blur-xl rounded-xl shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-y-auto border border-white/30 dark:border-gray-700/50">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/20 dark:border-gray-600/30">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Edit Task</h2>
            <p className="text-gray-700 dark:text-gray-300 text-sm mt-1">Update task details and assignments</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded-lg">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:mx-10">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                Task ID
              </label>
              <input
                type="text"
                value={formData.task_id}
                className="w-full border border-white/30 dark:border-gray-600/50 rounded-lg px-4 py-3 bg-white/30 dark:bg-gray-800/30 text-gray-600 dark:text-gray-400 font-mono cursor-not-allowed backdrop-blur-sm"
                placeholder="Task ID"
                readOnly
                disabled
              />
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Task ID cannot be changed after creation</p>
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                Task Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="w-full border border-white/30 dark:border-gray-600/50 rounded-lg px-4 py-3 bg-white/30 dark:bg-gray-800/30 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors backdrop-blur-sm"
                placeholder="Enter task title..."
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className={`block text-sm font-medium ${colors.text.primary} mb-2`}>
                Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                className={`w-full border ${colors.border.primary} rounded-lg px-4 py-3 ${colors.bg.secondary} ${colors.text.primary} placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors`}
                rows="4"
                placeholder="Describe the task in detail..."
                required
              />
            </div>

            {/* Related Info */}
            <div>
              <label className={`block text-sm font-medium ${colors.text.primary} mb-2`}>
                Related Information (URL/Reference)
              </label>
              <input
                type="text"
                value={formData.related_info}
                onChange={(e) => handleInputChange('related_info', e.target.value)}
                className={`w-full border ${colors.border.primary} rounded-lg px-4 py-3 ${colors.bg.secondary} ${colors.text.primary} placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors`}
                placeholder="https://example.com or reference info..."
              />
            </div>
            
            </div>
            <div className="space-y-6">

            {/* Exchange */}
            <div>
              <label className={`block text-sm font-medium ${colors.text.secondary} mb-2`}>
                Exchange
              </label>
              <ExchangeSelect
                value={formData.exchange}
                onChange={(e) => handleInputChange('exchange', e.target.value)}
              />
            </div>

            {/* Assigned Users */}
            <div>
              <UserMultiSelect
                selectedUsers={formData.assigned_to}
                onSelectionChange={(selectedUsers) => handleInputChange('assigned_to', selectedUsers)}
                placeholder="Select users to assign this task to..."
                department={currentDepartment}
                clearOnDepartmentChange={false}
              />
            </div>

            {/* Repeat toggle */}
            <div className=" border-1 border-gray-400 rounded-2xl p-4">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.repeat}
                  onChange={(e) => handleInputChange('repeat', e.target.checked)}
                  className="w-5 h-5 rounded-4xl border-gray-300 text-purple-600 focus:ring-purple-500 focus:ring-2"
                />
                <div>
                  <span className={`text-sm font-medium ${colors.text.primary}`}>
                    Repeat Weekly
                  </span>
                  <p className={`text-xs ${colors.text.muted}`}>
                    {formData.repeat 
                      ? "Task will repeat every week on selected days" 
                      : "Task will appear only on selected days lying within 7 days of task creation"}
                  </p>
                </div>
              </label>
            </div>

                      
            {/* Days of week selector */}
            <div className=" border-1 border-gray-400 rounded-2xl p-4">
              <label className={`block text-sm font-medium ${colors.text.secondary} mb-2`}>
                Active Days *
              </label>
              <div className="grid grid-cols-7 gap-2 pb-1">
                {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(day => (
                  <label key={day} className="flex flex-col items-center space-y-2 cursor-pointer group">
                  <div className={`w-12 h-12 rounded-full border-2 transition-all duration-200 flex items-center justify-center ${
                      formData.days.includes(day) 
                        ? 'bg-purple-500 border-purple-500 text-white shadow-lg' 
                        : `border-gray-300 ${colors.text.primary} hover:border-purple-300 hover:bg-purple-50`
                    }`}>
                  <input
                      type="checkbox"
                      checked={formData.days.includes(day)}
                      onChange={(e) => {
                        const updatedDays = e.target.checked 
                          ? [...formData.days, day]
                          : formData.days.filter(d => d !== day);
                        handleInputChange('days', updatedDays);
                      }}
                      className="sr-only"
                    />
                    <span className="text-sm font-medium">{day.slice(0, 3)}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Time Window */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className={`block text-sm font-medium ${colors.text.primary} mb-2`}>
                  Start Time *
                </label>
                <input
                  type="time"
                  value={formData.success_failure_window.start}
                  onChange={(e) => handleInputChange('success_failure_window.start', e.target.value)}
                  className={`w-full border ${colors.border.primary} rounded-lg px-4 py-3 ${colors.bg.tertiary} ${colors.text.primary} focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors`}
                  required
                />
                <p className={`text-xs ${colors.text.muted} mt-1`}>Daily start time (e.g., 09:00)</p>
              </div>

              <div>
                <label className={`block text-sm font-medium ${colors.text.primary} mb-2`}>
                  End Time *
                </label>
                <input
                  type="time"
                  value={formData.success_failure_window.end}
                  onChange={(e) => handleInputChange('success_failure_window.end', e.target.value)}
                  className={`w-full border ${colors.border.primary} rounded-lg px-4 py-3 ${colors.bg.tertiary} ${colors.text.primary} focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors`}
                  required
                />
                <p className={`text-xs ${colors.text.muted} mt-1`}>Daily end time (e.g., 17:00)</p>
              </div>
            </div>          
          </div>
          </div>
          

          {/* Footer */}
          <div className={`flex items-center justify-end space-x-4 pt-6 border-t ${colors.border.primary} mt-6`}>
            <button
              type="button"
              onClick={onClose}
              className={`px-6 py-3 border ${colors.border.primary} rounded-lg ${colors.text.primary} font-medium ${colors.interactive.hover} transition-colors`}
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white px-8 py-3 rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  <span>Update Task</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditTaskModal;
