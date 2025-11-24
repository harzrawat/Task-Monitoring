import React, { useState, useEffect } from 'react';
import { markUserUnavailable, getUsersForUserAssignment } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import { convertLocalDateToGMT } from '../../utils/timezoneUtils';

const MarkUnavailableModal = ({ isOpen, onClose, onSuccess, userInfo }) => {
  const { colors, isDarkMode } = useTheme();
  const [formData, setFormData] = useState({
    start_date: '',
    end_date: '',
    reason: '',
    assigned_to: 'let_admin_decide'
  });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      loadUsers();
      // Reset form when modal opens with default dates
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      setFormData({
        start_date: today.toISOString().split('T')[0],
        end_date: tomorrow.toISOString().split('T')[0],
        reason: '',
        assigned_to: 'let_admin_decide'
      });
      setErrors({});
    }
  }, [isOpen]);

  const loadUsers = async () => {
    try {
      const response = await getUsersForUserAssignment();
      const filteredUsers = (response.data || response).filter(
        user => user.email !== userInfo?.email
      );
      setUsers(filteredUsers);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.start_date) newErrors.start_date = 'Start date is required';
    if (!formData.end_date) newErrors.end_date = 'End date is required';
    if (!formData.reason.trim()) newErrors.reason = 'Reason is required';
    
    if (formData.start_date && formData.end_date) {
      if (new Date(formData.start_date) > new Date(formData.end_date)) {
        newErrors.end_date = 'End date must be after start date';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    setErrors({});
    
    try {
      // Convert local dates to GMT using utility function
      const startDateGMTString = convertLocalDateToGMT(formData.start_date);
      const endDateGMTString = convertLocalDateToGMT(formData.end_date);

      const submissionData = {
        ...formData,
        start_date: startDateGMTString, // GMT date
        end_date: endDateGMTString      // GMT date
      };

      const response = await markUserUnavailable(submissionData);
      const responseData = response.data || response;
      
      if (responseData.success) {
        onSuccess(responseData.message);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        setFormData({
          start_date: today.toISOString().split('T')[0],
          end_date: tomorrow.toISOString().split('T')[0],
          reason: '',
          assigned_to: 'let_admin_decide'
        });
        onClose();
      } else {
        setErrors(prev => ({
          ...prev,
          submit: responseData.error
        }));
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.msg || 'Failed to submit request';
      setErrors(prev => ({
        ...prev,
        submit: errorMessage
      }));
    } finally {
      setLoading(false);
    }
  };



  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
    // Clear submit error when user makes changes
    if (errors.submit) {
      setErrors(prev => ({ ...prev, submit: '' }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed top-[100px] left-0 right-0 bottom-0 bg-white/10 backdrop-blur-3xl flex items-center justify-center z-50 p-4">
      <div className="bg-white/20 dark:bg-gray-900/40 backdrop-blur-xl rounded-xl shadow-2xl max-w-md w-full border border-white/30 dark:border-gray-700/50">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Mark Unavailable
            </h3>
            <button
              onClick={onClose}
              className={`${colors.text.tertiary} hover:${colors.text.secondary} transition-colors`}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Start Date */}
            <div>
              <label className={`block text-sm font-medium ${colors.text.primary} mb-1`}>
                Start Date *
              </label>
              <input
                type="date"
                value={formData.start_date}
                onChange={(e) => handleInputChange('start_date', e.target.value)}
                className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.start_date ? 'border-red-500' : colors.border.primary
                } ${colors.bg.input} ${colors.text.primary}`}
                min={new Date().toISOString().split('T')[0]}
              />
              {errors.start_date && (
                <p className="text-red-500 text-xs mt-1">{errors.start_date}</p>
              )}
            </div>

            {/* End Date */}
            <div>
              <label className={`block text-sm font-medium ${colors.text.primary} mb-1`}>
                End Date *
              </label>
              <input
                type="date"
                value={formData.end_date}
                onChange={(e) => handleInputChange('end_date', e.target.value)}
                className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.end_date ? 'border-red-500' : colors.border.primary
                } ${colors.bg.input} ${colors.text.primary}`}
                min={formData.start_date || new Date().toISOString().split('T')[0]}
              />
              {errors.end_date && (
                <p className="text-red-500 text-xs mt-1">{errors.end_date}</p>
              )}
            </div>

            {/* Reason */}
            <div>
              <label className={`block text-sm font-medium ${colors.text.primary} mb-1`}>
                Reason *
              </label>
              <textarea
                value={formData.reason}
                onChange={(e) => handleInputChange('reason', e.target.value)}
                className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.reason ? 'border-red-500' : colors.border.primary
                } ${colors.bg.input} ${colors.text.primary}`}
                rows="3"
                placeholder="Please provide reason for unavailability..."
              />
              {errors.reason && (
                <p className="text-red-500 text-xs mt-1">{errors.reason}</p>
              )}
            </div>

            {/* Assign To */}
            <div>
              <label className={`block text-sm font-medium ${colors.text.primary} mb-1`}>
                Assign Tasks To
              </label>
              <select
                value={formData.assigned_to}
                onChange={(e) => handleInputChange('assigned_to', e.target.value)}
                className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent 
                ${colors.border.primary} ${colors.bg.card} ${colors.text.primary}`}
                style={{
                  backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
                  color: isDarkMode ? '#f9fafb' : '#111827'
                }}
              >
                <option 
                  value="let_admin_decide"
                  style={{
                    backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
                    color: isDarkMode ? '#f9fafb' : '#111827'
                  }}
                >
                  Let admin decide
                </option>
                {users.map(user => (
                  <option 
                    key={user.email} 
                    value={user.email}
                    style={{
                      backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
                      color: isDarkMode ? '#f9fafb' : '#111827'
                    }}
                  >
                    {user.name} ({user.email})
                  </option>
                ))}
              </select>
            </div>

            {/* Error Message */}
            {errors.submit && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                <div className="flex">
                  <svg className="w-5 h-5 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm text-red-700 dark:text-red-300">{errors.submit}</p>
                </div>
              </div>
            )}

            {/* Buttons */}
            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className={`flex-1 px-4 py-2 border rounded-lg font-medium transition-colors 
                      ${colors.border.primary} ${colors.text.secondary} 
                      hover:bg-gray-50 dark:hover:bg-gray-700`}              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors
                      ${loading ? 'opacity-50 cursor-not-allowed' : ''}
                      bg-orange-500 hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700 
                      text-white`}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Submitting...
                  </div>
                ) : (
                  'Submit Request'
                )}
              </button>


            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MarkUnavailableModal;
