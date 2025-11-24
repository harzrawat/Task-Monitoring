import React from 'react';
import { useTheme } from '../../../context/ThemeContext';
import TaskTable from '../../tasks/TaskTable';
import TaskFilters from '../../tasks/TaskFilters';
import LoadingSpinner from '../../common/LoadingSpinner';
import EmptyState from '../../common/EmptyState';

const HistoricalTasksTab = ({ 
  loadingHistorical,
  historicalTasks,
  filteredHistoricalTasks,
  selectedDate,
  onDateChange,
  historicalFilters,
  onHistoricalFiltersChange,
  onTaskUpdate
}) => {
  const { colors } = useTheme();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className={`text-xl font-bold ${colors.text.primary}`}>Tasks' History </h2>
          <p className={`text-sm mt-1 ${colors.text.secondary}`}>View tasks from previous days</p>
        </div>
        <div className="flex items-center space-x-2">
          <label className={`text-sm font-medium ${colors.text.primary}`}>Select Date:</label>
          <div className='relative'>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              max={new Date(new Date().setDate(new Date().getDate() - 0)).toISOString().split('T')[0]}
              className={`border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors ${colors.bg.input} ${colors.border.primary} ${colors.text.primary}`}
            />
            <svg xmlns="http://www.w3.org/2000/svg" className={`${colors.bg.secondary} pointer-events-none absolute right-3 top-1/2 h-4 w-4 ${colors.text.primary} -translate-y-1/2`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3M16 7V3M3 11H21M5 19H19C20.1 19 21 18.1 21 17V7C21 5.9 20.1 5 19 5H5C3.9 5 3 5.9 3 7V17C3 18.1 3.9 19 5 19Z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Historical Task Filters */}
      <TaskFilters
        filters={historicalFilters}
        onFiltersChange={onHistoricalFiltersChange}
        isAdmin={true}
      />

      {loadingHistorical ? (
        <LoadingSpinner 
          size="md" 
          message="Loading historical tasks..."
          showMessage={true}
        />
      ) : historicalTasks.length === 0 ? (
        <EmptyState
          icon={(props) => (
            <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          )}
          title="No tasks found"
          description="No tasks were created on the selected date."
        />
      ) : (
        <TaskTable
          tasks={filteredHistoricalTasks}
          onTaskUpdate={onTaskUpdate}
          isHistorical={true}
        />
      )}
    </div>
  );
};

export default HistoricalTasksTab;
