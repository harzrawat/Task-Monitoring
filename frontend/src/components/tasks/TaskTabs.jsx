import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import TaskFilters from './TaskFilters';
import TaskTable from './TaskTable';
import ScheduledTasksTable from './ScheduledTasksTable';

const TaskTabs = ({ 
  activeSubTab, 
  onSubTabChange, 
  allTasks, 
  yourTasks, 
  scheduledTasks,
  filters, 
  onFiltersChange, 
  onTaskUpdate,
  onTaskEdit
}) => {
  const { colors } = useTheme();

  const getCurrentTasks = () => {
    if (activeSubTab === 'all-tasks') return allTasks;
    if (activeSubTab === 'your-tasks') return yourTasks;
    if (activeSubTab === 'scheduled-tasks') return scheduledTasks;
    return allTasks;
  };

  return (
    <div>
      {/* Sub-tab Navigation */}
      <div className="mb-6">
        <div className=" flex space-x-1 bg-gray-800 p-1 rounded-lg w-fit">
          <button
            onClick={() => onSubTabChange('all-tasks')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
              activeSubTab === 'all-tasks'
                ? `${colors.bg.primary} ${colors.text.primary} shadow-sm border ${colors.border.primary}`
                : `text-white hover:${colors.text.primary} hover:bg-white/50 dark:hover:bg-gray-700/50`
            }`}
          >
            All Tasks ({allTasks.length})
          </button>
          <button
            onClick={() => onSubTabChange('your-tasks')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
              activeSubTab === 'your-tasks'
                ? `${colors.bg.primary} ${colors.text.primary} shadow-sm border ${colors.border.primary}`
                : `text-white hover:${colors.text.primary} hover:bg-white/50 dark:hover:bg-gray-700/50`
            }`}
          >
            Your Tasks ({yourTasks.length})
          </button>
          <button
            onClick={() => onSubTabChange('scheduled-tasks')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
              activeSubTab === 'scheduled-tasks'
                ? `${colors.bg.primary} ${colors.text.primary} shadow-sm border ${colors.border.primary}`
                : `text-white hover:${colors.text.primary} hover:bg-white/50 dark:hover:bg-gray-700/50`
            }`}
          >
            Scheduled Tasks ({scheduledTasks?.length || 0})
          </button>
        </div>
      </div>

      {activeSubTab === 'scheduled-tasks' ? (
        <ScheduledTasksTable
          tasks={scheduledTasks || []}
          onTaskUpdate={onTaskUpdate}
          onTaskEdit={onTaskEdit}
        />
      ) : (
        <>
          <TaskFilters
            filters={filters}
            onFiltersChange={onFiltersChange}
            isAdmin={true}
          />

          <TaskTable
            tasks={getCurrentTasks()}
            onTaskUpdate={onTaskUpdate}
            onTaskEdit={onTaskEdit}
            isAdmin={true}
          />
        </>
      )}
    </div>
  );
};

export default TaskTabs;
