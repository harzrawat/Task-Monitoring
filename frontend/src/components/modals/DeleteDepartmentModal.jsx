import { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { deleteDepartment } from '../../services/api';
import Modal from '../common/Modal';

const DeleteDepartmentModal = ({ isOpen, onClose, departmentName, onDepartmentDeleted, availableDepartments = [] }) => {
  const { colors } = useTheme();
  const [selectedDepartment, setSelectedDepartment] = useState(departmentName || '');
  const [confirmationName, setConfirmationName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDeleteDepartment = async () => {
    if (!selectedDepartment) {
      setError('Please select a department to delete.');
      return;
    }

    if (!confirmationName.trim()) {
      setError('Please enter the department name to confirm deletion.');
      return;
    }

    if (confirmationName.trim().toLowerCase() !== selectedDepartment.toLowerCase()) {
      setError('Department name confirmation does not match. Please enter the exact department name.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await deleteDepartment(selectedDepartment, confirmationName.trim());
      if (response.data.success) {
        alert(response.data.message || 'Department deleted successfully!');
        if (onDepartmentDeleted) {
          onDepartmentDeleted();
        }
        handleClose();
        // Refresh the page to ensure all data is updated
        window.location.reload();
      } else {
        setError(response.data.error || 'Failed to delete department.');
      }
    } catch (error) {
      console.error('Error deleting department:', error);
      const errorMessage = error.response?.data?.error || 'An unexpected error occurred.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedDepartment(departmentName || '');
    setConfirmationName('');
    setError('');
    setLoading(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Delete Department">
      <div className="space-y-4">
        <div className={`p-4 bg-red-50 border border-red-200 rounded-lg ${colors.text.primary}`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                Warning: 
              </h3>
              <div className="mt-2 text-sm text-red-700">
                <p>
                  Deleting a department will:
                </p>
                <ul className="list-disc list-inside mt-1 space-y-1">
                  <li>Remove all tasks for this department</li>
                  <li>Delete all department member records</li>
                  <li>This action is permanent and cannot be reversed</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="departmentSelect" className={`block text-sm font-medium mb-1 ${colors.text.primary}`}>
            Select Department to Delete *
          </label>
          <select
            id="departmentSelect"
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="w-full p-3 border rounded-lg bg-white text-black"
            disabled={loading}
          >
            <option value="">Select a department...</option>
            {availableDepartments.map((dept) => (
              <option key={dept.department_name} value={dept.department_name}>
                {dept.department_name} ({dept.total_members} members)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="confirmationName" className={`block text-sm font-medium mb-1 ${colors.text.primary}`}>
            Type the department name to confirm deletion *
          </label>
          <div className="relative">
            <input
              id="confirmationName"
              type="text"
              value={confirmationName}
              onChange={(e) => setConfirmationName(e.target.value)}
              placeholder={selectedDepartment ? `Enter "${selectedDepartment}" to confirm (case-sensitive)` : "Select a department first"}
              className="w-full p-3 pr-12 border rounded-lg bg-white text-black"
              disabled={loading || !selectedDepartment}
            />
            <button
              onClick={handleDeleteDepartment}
              disabled={loading || !selectedDepartment || !confirmationName.trim()}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-red-600 text-white hover:bg-red-700"
              title="Delete Department"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* <div className="flex space-x-3">
          <button
            onClick={handleClose}
            disabled={loading}
            className="flex-1 py-3 px-4 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleDeleteDepartment}
            disabled={loading || !selectedDepartment || !confirmationName.trim()}
            className="flex-1 py-3 px-4 rounded-lg font-medium transition-colors bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Deleting...' : 'Delete Department'}
          </button>
        </div> */}
      </div>
    </Modal>
  );
};

export default DeleteDepartmentModal;
