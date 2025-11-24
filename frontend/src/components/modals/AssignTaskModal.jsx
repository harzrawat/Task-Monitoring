import { useState, useEffect, useContext } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { AuthContext } from '../../context/AuthContext';
import { getUsersForUserAssignment, assignTaskTemporarily } from '../../services/api';
import { Modal, LoadingSpinner } from '../common';
import { convertLocalDateToGMT } from '../../utils/timezoneUtils';

const AssignTaskModal = ({ task, isOpen, onClose, onTaskAssigned }) => {
  const { colors } = useTheme();
  const { currentDepartment, user } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    assigned_to: '',
    assignment_start_date: '',
    assignment_end_date: '',
    reason: ''
  });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadUsers();
      // Set default start date to today
      const today = new Date().toISOString().split('T')[0];
      setFormData(prev => ({
        ...prev,
        assignment_start_date: today
      }));
    }
  }, [isOpen, task, currentDepartment]);

  const loadUsers = async () => {
    try {
      const response = await getUsersForUserAssignment();
      // Filter out users who are already assigned to this task
      const allUsers = response.data;
      const taskAssignedUsers = task.assigned_to || [];
      
      // Filter users based on current department context and task assignment
      let availableUsers = allUsers.filter(user =>
        !taskAssignedUsers.includes(user.email)
      );
      
      // If we have a current department, filter users to only show those in that department
      if (currentDepartment) {
        availableUsers = availableUsers.filter(user => 
          user.departments && user.departments.includes(currentDepartment)
        );
      }
      
      setUsers(availableUsers);
    } catch (error) {
      console.error('Error loading users:', error);
      setError('Failed to load users');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Validate dates in local timezone first
      const startDateLocal = new Date(formData.assignment_start_date + 'T00:00:00');
      const endDateLocal = new Date(formData.assignment_end_date + 'T00:00:00');

      if (startDateLocal >= endDateLocal) {
        setError('End date must be after start date');
        setLoading(false);
        return;
      }

      // Convert local dates to GMT using utility function
      const startDateGMTString = convertLocalDateToGMT(formData.assignment_start_date);
      const endDateGMTString = convertLocalDateToGMT(formData.assignment_end_date);

      const assignmentData = {
        task_id: task.task_id || task._id,
        assigned_to: formData.assigned_to,
        assignment_start_date: startDateGMTString, // GMT date
        assignment_end_date: endDateGMTString,     // GMT date
        reason: formData.reason,
        department: currentDepartment || ''
      };

      await assignTaskTemporarily(assignmentData);

      // Reset form
      setFormData({
        assigned_to: '',
        assignment_start_date: '',
        assignment_end_date: '',
        reason: ''
      });

      onTaskAssigned();
      onClose();
    } catch (error) {
      console.error('Assignment error:', error);
      // Don't show technical errors to user, show generic message
      setError('Unable to assign task. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Assign Task Temporarily"
    >
      {/* Task Info */}
      <div className={`${colors.bg.secondary} rounded-lg p-4 mb-6`}>
        <h3 className={`font-medium ${colors.text.primary} mb-2`}>{task?.title}</h3>
        <p className={`text-sm ${colors.text.secondary}`}>{task?.description}</p>
      </div>

      {error && (
        <div className="bg-red-100 dark:bg-red-900/20 border border-red-400 text-red-700 dark:text-red-400 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        

        {/* Assign To */}
        <div>
          <label className={`block text-sm font-medium ${colors.text.primary} mb-2`}>
            Assign To *
          </label>
          {users.length === 0 ? (
            <div className={`w-full px-3 py-2 ${colors.bg.secondary} ${colors.border.primary} border rounded-lg ${colors.text.secondary} text-center`}>
              {currentDepartment 
                ? `No users available in ${currentDepartment} department` 
                : "No users available for assignment (all users are already assigned to this task)"
              }
            </div>
          ) : (
            <select
              name="assigned_to"
              value={formData.assigned_to}
              onChange={handleChange}
              required
              className={`w-full px-3 py-2 ${colors.bg.primary} ${colors.border.primary} border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${colors.text.primary}`}
            >
              <option value="">Select a user</option>
              {users.map(user => (
                <option key={user.email} value={user.email}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Start Date */}
        <div>
          <label className={`block text-sm font-medium ${colors.text.primary} mb-2`}>
            Start Date *
          </label>
          <input
            type="date"
            name="assignment_start_date"
            value={formData.assignment_start_date}
            onChange={handleChange}
            required
            className={`w-full px-3 py-2 ${colors.bg.primary} ${colors.border.primary} border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${colors.text.primary}`}
          />
        </div>

        {/* End Date */}
        <div>
          <label className={`block text-sm font-medium ${colors.text.primary} mb-2`}>
            End Date *
          </label>
          <input
            type="date"
            name="assignment_end_date"
            value={formData.assignment_end_date}
            onChange={handleChange}
            required
            className={`w-full px-3 py-2 ${colors.bg.primary} ${colors.border.primary} border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${colors.text.primary}`}
          />
        </div>

        {/* Reason */}
        <div>
          <label className={`block text-sm font-medium ${colors.text.primary} mb-2`}>
            Reason (Optional)
          </label>
          <textarea
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            rows={3}
            placeholder="Why are you assigning this task temporarily?"
            className={`w-full px-3 py-2 ${colors.bg.primary} ${colors.border.primary} border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${colors.text.primary} placeholder-gray-400 dark:placeholder-gray-500 resize-none`}
          />
        </div>

        {/* Buttons */}
        <div className="flex space-x-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className={`flex-1 px-4 py-2 ${colors.bg.secondary} ${colors.text.primary} rounded-lg hover:opacity-80 transition-opacity`}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || users.length === 0}
            className="flex-1 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <LoadingSpinner size="sm" text="Assigning..." />
            ) : users.length === 0 ? (
              'No Users Available'
            ) : (
              'Assign Task'
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default AssignTaskModal;
