import React from 'react';
import { useTheme } from '../../../context/ThemeContext';
import TaskTabs from '../../tasks/TaskTabs';
import LoadingSpinner from '../../common/LoadingSpinner';

const TasksTab = ({ 
  loadingTasks,
  activeSubTab,
  onSubTabChange,
  filteredTasks,
  yourTasks,
  scheduledTasks,
  taskFilters,
  onFiltersChange,
  onTaskEdit,
  onTaskDetailsEdit
}) => {
  const { colors } = useTheme();

  return (
    <div>
      <div className="mb-6">
        <div>
          <h2 className={`text-xl font-bold ${colors.text.primary}`}>Tasks</h2>
          <p className={`text-sm mt-1 ${colors.text.secondary}`}>Monitor and manage all system tasks</p>
        </div>
      </div>

      {loadingTasks ? (
        <LoadingSpinner 
          size="md" 
          message="Loading tasks..."
          showMessage={true}
        />
      ) : (
        <TaskTabs
          activeSubTab={activeSubTab}
          onSubTabChange={onSubTabChange}
          allTasks={filteredTasks}
          yourTasks={yourTasks}
          scheduledTasks={scheduledTasks}
          filters={taskFilters}
          onFiltersChange={onFiltersChange}
          onTaskUpdate={null} // Status updates handled by WebSocket
          onTaskEdit={onTaskEdit}
          onTaskDetailsEdit={onTaskDetailsEdit}
        />
      )}
    </div>
  );
};

export default TasksTab;
