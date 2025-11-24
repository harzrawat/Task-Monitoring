import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../../../context/ThemeContext';
import UserManagementTable from '../../users/UserManagementTable';
import LoadingSpinner from '../../common/LoadingSpinner';
import DeleteDepartmentModal from '../../modals/DeleteDepartmentModal';

const UserManagementTab = ({ 
  loadingUsers,
  allUsers,
  onUserUpdate,
  currentUserEmail,
  currentDepartment,
  onUserRoleChange,
  showCreateDepartmentButton = false,
  onCreateDepartment,
  superAdminDepartments = [],
  onDepartmentDeleted,
  refreshDepartmentData
}) => {
  const { colors } = useTheme();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleDeleteDepartmentFromModal = () => {
    setShowDeleteModal(true);
    setShowDropdown(false);
  };

  const handleCloseDeleteModal = () => {
    setShowDeleteModal(false);
  };

  const handleDepartmentDeleted = () => {
    if (onDepartmentDeleted) {
      onDepartmentDeleted();
    }
    if (refreshDepartmentData) {
      refreshDepartmentData();
    }
  };

  return (
    <div>
      <div className={`${showCreateDepartmentButton ? 'flex justify-between items-center' : ''} mb-6`}>
        <div>
          <h2 className={`text-xl font-bold ${colors.text.primary}`}>User Management</h2>
          <p className={`text-sm mt-1 ${colors.text.secondary}`}>Manage all users </p>
        </div>
        {showCreateDepartmentButton && (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              onMouseEnter={() => setShowDropdown(!showDropdown)}
              className="bg-purple-600 text-white hover:bg-purple-700 px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
            >
              <span>Department Actions</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            {showDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-50 border">
                <div className="py-1">
                  <button
                    onClick={() => {
                      onCreateDepartment();
                      setShowDropdown(false);
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Create Department
                  </button>
                  {superAdminDepartments.length > 0 && (
                    <div className="border-t">
                      <button
                        onClick={handleDeleteDepartmentFromModal}
                        className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        Delete Department
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      
      {loadingUsers ? (
        <LoadingSpinner 
          size="md" 
          message="Loading users..."
          showMessage={true}
        />
      ) : (
        <UserManagementTable
          users={allUsers}
          onUserUpdate={onUserUpdate}
          currentUserEmail={currentUserEmail}
          currentDepartment={currentDepartment}
          onUserRoleChange={onUserRoleChange}
        />
      )}

      <DeleteDepartmentModal
        isOpen={showDeleteModal}
        onClose={handleCloseDeleteModal}
        availableDepartments={superAdminDepartments}
        onDepartmentDeleted={handleDepartmentDeleted}
      />
    </div>
  );
};

export default UserManagementTab;
