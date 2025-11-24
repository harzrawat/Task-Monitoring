import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { getUnavailableUsers, getUsersForUserAssignment, declineUnavailableUserRequest } from '../../services/api';
import BulkAssignTasksModal from '../modals/BulkAssignTasksModal';

const UnavailableUsersTable = ({ onUpdate }) => {
  const { colors, isDarkMode } = useTheme();
  const [unavailableUsers, setUnavailableUsers] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [assignModalOpen, setAssignModalOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError('');
    
    try {
      const [unavailableResponse, usersResponse] = await Promise.all([
        getUnavailableUsers(),
        getUsersForUserAssignment()
      ]);

      setUnavailableUsers(unavailableResponse.data || []);
      setAvailableUsers(usersResponse.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load unavailable users data');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignTasks = (user) => {
    setSelectedUser(user);
    setAssignModalOpen(true);
  };

  const handleAssignSuccess = () => {
    setAssignModalOpen(false);
    setSelectedUser(null);
    loadData(); // Refresh data
    if (onUpdate) onUpdate();
  };

  const handleDeclineRequest = async (user) => {
    if (!window.confirm(`Are you sure you want to decline the unavailability request for ${user.user_email}? The user will be notified of this decision.`)) {
      return;
    }

    try {
      const response = await declineUnavailableUserRequest(user.user_email);
      const responseData = response.data || response;

      if (responseData.success) {
        // Show success message
        alert(responseData.message || 'Request declined successfully');
        loadData(); // Refresh data
        if (onUpdate) onUpdate();
      } else {
        alert(responseData.error || 'Failed to decline request');
      }
    } catch (error) {
      console.error('Error declining request:', error);
      const errorMessage = error.response?.data?.error || error.response?.data?.msg || 'Failed to decline request';
      alert(errorMessage);
    }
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

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading unavailable users...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 mb-4">
          <svg className="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-red-800 mb-2">Error Loading Data</h3>
        <p className="text-red-600 mb-4">{error}</p>
        <button
          onClick={loadData}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (unavailableUsers.length === 0) {
    return (
      <div className="text-center py-12">
        <svg className={`mx-auto h-12 w-12 ${colors.text.tertiary}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 className={`mt-2 text-sm font-medium ${colors.text.primary}`}>No Pending Requests</h3>
        <p className={`mt-1 text-sm ${colors.text.secondary}`}>No users have requested admin assistance for task assignment.</p>
      </div>
    );
  }

  return (
    <>
      <div className={`${colors.bg.card} shadow-lg rounded-xl overflow-hidden ${colors.border.primary} border`}>
        {/* Table Header */}
        <div className={`${colors.bg.tableHeader} px-6 py-4 ${colors.border.primary} border-b`}>
          <div className={`grid grid-cols-7 gap-4 text-xs font-semibold ${colors.text.secondary} uppercase tracking-wider`}>
            <div className="flex items-center">
              <span>User</span>
            </div>
            <div className="flex items-center">
              <span>Start Date</span>
            </div>
            <div className="flex items-center">
              <span>End Date</span>
            </div>
            <div className="flex items-center">
              <span>Reason</span>
            </div>
            <div className="flex items-center">
              <span>Task Count</span>
            </div>
            <div className="flex items-center">
              <span>Actions</span>
            </div>
          </div>
        </div>

        {/* Table Body */}
        <div className={`divide-y ${colors.border.table}`}>
          {unavailableUsers.map((user, index) => (
            <div
              key={user._id || index}
              className={`px-6 py-4 transition-all duration-200 ${colors.bg.tableRowHover}`}
            >
              {/* Desktop Layout */}
              <div className="hidden lg:grid grid-cols-7 gap-4 items-center">
                {/* User */}
                <div className={`text-sm font-medium ${colors.text.tableText}`}>
                  {user.user_email}
                </div>

                {/* Start Date */}
                <div className={`text-sm ${colors.text.secondary}`}>
                  {formatDate(user.start_date)}
                </div>

                {/* End Date */}
                <div className={`text-sm ${colors.text.secondary}`}>
                  {formatDate(user.end_date)}
                </div>

                {/* Reason */}
                <div className={`text-sm ${colors.text.secondary}`}>
                  {user.reason || 'N/A'}
                </div>

                {/* Task Count */}
                <div className={`text-sm ${colors.text.secondary}`}>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                    {user.task_count || 0} tasks
                  </span>
                </div>

                {/* Actions */}
                <div className="col-span-2 text-sm">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleAssignTasks(user)}
                      className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                    >
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                      </svg>
                      Assign Tasks
                    </button>
                    <button
                      onClick={() => handleDeclineRequest(user)}
                      className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                    >
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      Decline
                    </button>
                  </div>
                </div>
              </div>

              {/* Mobile Layout */}
              <div className="lg:hidden space-y-3">
                <div className="flex items-center justify-between">
                  <div className={`text-sm font-medium ${colors.text.tableText}`}>
                    {user.user_email}
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                    {user.task_count || 0} tasks
                  </span>
                </div>
                
                <div className={`text-sm ${colors.text.secondary}`}>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="font-medium">Start:</span> {formatDate(user.start_date)}
                    </div>
                    <div>
                      <span className="font-medium">End:</span> {formatDate(user.end_date)}
                    </div>
                  </div>
                </div>
                
                <div className={`text-sm ${colors.text.secondary}`}>
                  <span className="font-medium">Reason:</span> {user.reason || 'N/A'}
                </div>
                
                <div className="flex justify-center space-x-3 pt-2">
                  <button
                    onClick={() => handleAssignTasks(user)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                    </svg>
                    Assign Tasks
                  </button>
                  <button
                    onClick={() => handleDeclineRequest(user)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Decline
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Table Footer */}
        <div className={`${colors.bg.tableHeader} px-6 py-4 ${colors.border.primary} border-t`}>
          <div className="flex items-center justify-between">
            <div className={`text-sm ${colors.text.secondary} font-medium`}>
              Total: {unavailableUsers.length} pending request{unavailableUsers.length !== 1 ? 's' : ''}
            </div>
            <div className={`text-xs ${colors.text.tertiary}`}>
              Users waiting for task assignment
            </div>
          </div>
        </div>
      </div>

      {/* Bulk Assign Tasks Modal */}
      <BulkAssignTasksModal
        isOpen={assignModalOpen}
        onClose={() => {
          setAssignModalOpen(false);
          setSelectedUser(null);
        }}
        onSuccess={handleAssignSuccess}
        selectedUser={selectedUser}
        availableUsers={availableUsers}
      />
    </>
  );
};

export default UnavailableUsersTable;
