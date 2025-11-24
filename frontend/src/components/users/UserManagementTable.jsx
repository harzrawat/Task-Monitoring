import React, { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';

const UserManagementTable = ({ 
  users, 
  onUserUpdate, 
  currentUserEmail, 
  currentDepartment, 
  onUserRoleChange, 
}) => {
  const { colors } = useTheme();
  const [updatingUsers, setUpdatingUsers] = useState({});
  const [updatingRoles, setUpdatingRoles] = useState({});

  // DEBUG: Add comprehensive logging
  console.log('=== UserManagementTable Debug ===');
  console.log('Raw users prop:', users);
  console.log('Users type:', typeof users);
  console.log('Users is array:', Array.isArray(users));
  console.log('Current user email:', currentUserEmail);
  console.log('Current department:', currentDepartment);
  console.log('Users length:', users ? users.length : 'users is null/undefined');

  // Ensure users is an array
  const safeUsers = Array.isArray(users) ? users : [];
  console.log('Safe users length:', safeUsers.length);
  console.log('Safe users:', safeUsers);
  
  // Filter out current user
  const filteredUsers = safeUsers.filter(user => user.email !== currentUserEmail);
  console.log('Filtered users (excluding current user):', filteredUsers);
  console.log('Filtered users length:', filteredUsers.length);
  console.log('=== End UserManagementTable Debug ===');


  const handleUserAction = async (email, action) => {
    if (action === 'delete') {
      if (!window.confirm(`Are you sure you want to permanently delete user ${email}?`)) {
        return;
      }
    }

    setUpdatingUsers(prev => ({ ...prev, [email]: true }));
    
    try {
      await onUserUpdate(email, action);
    } catch (error) {
      console.error('Error updating user:', error);
      alert('Failed to update user');
    } finally {
      setUpdatingUsers(prev => ({ ...prev, [email]: false }));
    }
  };

  const handleRoleChange = async (userEmail, department, newRole) => {
    const roleKey = `${userEmail}-${department}`;
    setUpdatingRoles(prev => ({ ...prev, [roleKey]: true }));
    
    try {
      await onUserRoleChange(userEmail, department, newRole);
    } catch (error) {
      console.error('Error updating role:', error);
    } finally {
      setUpdatingRoles(prev => ({ ...prev, [roleKey]: false }));
    }
  };

  const getRoleForCurrentDepartment = (user) => {
      return user.current_department_role;
  };


  const getFlagColor = (flag) => {
    switch (flag) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'suspend':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  if (safeUsers.length === 0) {
    return (
      <div className={`${colors.bg.secondary} rounded-lg p-8 text-center`}>
        <div className="text-gray-400 mb-4">
          <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
          </svg>
        </div>
        <h3 className={`text-lg font-medium ${colors.text.primary} mb-2`}>
          No Users Found
        </h3>
        <p className={colors.text.secondary}>
          No users with role 'user' found in the system.
        </p>
      </div>
    );
  }

  return (
    <div className={`${colors.bg.secondary} rounded-lg shadow overflow-hidden`}>
      {/* No Department Warning */}
      {!currentDepartment && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                No department selected. Role management is disabled. Please select a department to manage user roles.
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          
          {/* Table Header */}
          <thead className={colors.bg.tertiary}>
            <tr>
              <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                User
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                Email
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                Role
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                Status
              </th>

              <th className={`px-6 py-3 text-left text-xs font-medium ${colors.text.secondary} uppercase tracking-wider`}>
                Actions
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className={`${colors.bg.secondary} divide-y ${colors.border.primary}`}>
            {/* {users.map((user) => ( */}
            {filteredUsers.map((user) => (

              <tr key={user.email} className={`${colors.bg.tableRowHover} transition-colors duration-200`}>
                <td className="px-6 py-4">
                  <div className={`text-sm font-medium ${colors.text.primary}`}>
                    {user.name}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className={`text-sm ${colors.text.secondary}`}>
                    {user.email}
                  </div>
                </td>
                <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        
                        <select
                          value={getRoleForCurrentDepartment(user)}
                          onChange={(e) => handleRoleChange(user.email, currentDepartment, e.target.value)}
                          disabled={updatingRoles[`${user.email}-${currentDepartment}`] || !currentDepartment}
                          className={`text-xs border rounded px-1 py-0.5 bg-white border-gray-300 ${!currentDepartment ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <option value="none">Remove from dept</option>
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>
                      
                    </div>

                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getFlagColor(user.flag)}`}>
                    {user.flag}
                  </span>
                </td>

                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-2">
                    {user.flag !== 'active' && (
                      <button
                        onClick={() => handleUserAction(user.email, 'active')}
                        disabled={updatingUsers[user.email]}
                        className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                      >
                        {updatingUsers[user.email] ? 'Updating...' : 'Activate'}
                      </button>
                    )}
                    {user.flag !== 'suspend' && (
                      <button
                        onClick={() => handleUserAction(user.email, 'suspend')}
                        disabled={updatingUsers[user.email]}
                        className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-yellow-600 hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 disabled:opacity-50"
                      >
                        {updatingUsers[user.email] ? 'Updating...' : 'Suspend'}
                      </button>
                    )}
                    <button
                      // onClick={() => handleUserAction(user.email, 'delete')}
                      onClick={undefined}
                      // disabled={updatingUsers[user.email]}
                      disabled={true}
                      className="cursor-not-allowed inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
                    >
                      {updatingUsers[user.email] ? 'Deleting...' : 'Delete'}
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
        {/* No Department Warning for Mobile */}
        {!currentDepartment && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 m-4 rounded">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  No department selected. Role management is disabled.
                </p>
              </div>
            </div>
          </div>
        )}
        {filteredUsers
          .map((user) => (
          <div key={user.email} className={`p-4 border-b ${colors.border.primary} last:border-b-0`}>
            <div className="mb-2">
              <h3 className={`font-medium ${colors.text.primary}`}>{user.name}</h3>
              <p className={`text-sm ${colors.text.secondary}`}>{user.email}</p>
            </div>
            <div className="flex items-center space-x-2 mb-3">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    
                    <select
                      value={getRoleForCurrentDepartment(user)}
                      onChange={(e) => handleRoleChange(user.email, currentDepartment, e.target.value)}
                      disabled={updatingRoles[`${user.email}-${currentDepartment}`] || !currentDepartment}
                      className={`text-xs border rounded px-1 py-0.5 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 ${!currentDepartment ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <option value="none">Remove from dept</option>
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  
                </div>
              
              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getFlagColor(user.flag)}`}>
                {user.flag}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {user.flag !== 'active' && (
                <button
                  onClick={() => handleUserAction(user.email, 'active')}
                  disabled={updatingUsers[user.email]}
                  className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-green-600 hover:bg-green-700 disabled:opacity-50"
                >
                  {updatingUsers[user.email] ? 'Updating...' : 'Activate'}
                </button>
              )}
              {user.flag !== 'suspend' && (
                <button
                  onClick={() => handleUserAction(user.email, 'suspend')}
                  disabled={updatingUsers[user.email]}
                  className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-yellow-600 hover:bg-yellow-700 disabled:opacity-50"
                >
                  {updatingUsers[user.email] ? 'Updating...' : 'Suspend'}
                </button>
              )}
              <button
                // onClick={() => handleUserAction(user.email, 'delete')}
                onClick={undefined}
                // disabled={updatingUsers[user.email]}
                disabled={true}
                className="cursor-not-allowed inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
              >
                {updatingUsers[user.email] ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserManagementTable;
