import React from 'react';
import { useTheme } from '../../../context/ThemeContext';
import TemporaryTasksTable from '../../tasks/TemporaryTasksTable';
import LoadingSpinner from '../../common/LoadingSpinner';

const TemporaryTasksTab = ({ 
  loadingTemporary,
  temporaryTasks,
  onTaskUpdate
}) => {
  const { colors } = useTheme();

  return (
    <div>
      <div className="mb-6">
        <div>
          <h2 className={`text-xl font-bold ${colors.text.primary}`}>Temporary Task Assignments</h2>
          <p className={`text-sm mt-1 ${colors.text.secondary}`}>View all temporary task assignments across users</p>
        </div>
      </div>
      {loadingTemporary ? (
        <LoadingSpinner 
          size="md" 
          message="Loading temporary tasks..."
          showMessage={true}
        />
      ) : (
        <TemporaryTasksTable
          tasks={temporaryTasks}
          viewMode="admin-view"
          showActions={false}
          onTaskUpdate={onTaskUpdate}
        />
      )}
    </div>
  );
};

export default TemporaryTasksTab;
