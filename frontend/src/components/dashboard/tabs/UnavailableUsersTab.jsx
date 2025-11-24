import React from 'react';
import { useTheme } from '../../../context/ThemeContext';
import UnavailableUsersTable from '../../users/UnavailableUsersTable';
import LoadingSpinner from '../../common/LoadingSpinner';

const UnavailableUsersTab = ({ 
  loadingUnavailable,
  onUpdate
}) => {
  const { colors } = useTheme();

  return (
    <div>
      <div className="mb-6">
        <div>
          <h2 className={`text-xl font-bold ${colors.text.primary}`}>Unavailable Users</h2>
          <p className={`text-sm mt-1 ${colors.text.secondary}`}>Manage tasks for unavailable users</p>
        </div>
      </div>
      {loadingUnavailable ? (
        <LoadingSpinner 
          size="md" 
          message="Loading unavailable users..."
          showMessage={true}
        />
      ) : (
        <UnavailableUsersTable onUpdate={onUpdate} />
      )}
    </div>
  );
};

export default UnavailableUsersTab;
