import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import TaskFormFields from './TaskFormFields';
import SchedulingConfig from './SchedulingConfig';
import TimeWindowConfig from './TimeWindowConfig';

const TaskCreationForm = ({ 
  newTask, 
  onInputChange, 
  onSubmit, 
  onReset,
  currentDepartment,
  departmentRoles,
  extractDayFromDate,
  getOneDayBefore
}) => {
  const { colors } = useTheme();

  return (
    <div>
      <div className="mb-6">
        <h2 className={`text-xl font-bold ${colors.text.primary}`}>Create New Task</h2>
        <p className={`text-sm mt-1 ${colors.text.secondary}`}>
          {currentDepartment 
            ? `Creating task for department: ${currentDepartment}` 
            : 'You must be in a department to create tasks.'}
        </p>
      </div>
      {departmentRoles.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-lg text-red-500">You are not in any department.</p>
          <p className="mt-2 text-sm text-gray-600">You must be a member of a department to create tasks.</p>
        </div>
      ) : (
        <div className="max-w-7xl">
          <form onSubmit={onSubmit} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:mx-10">
              <TaskFormFields 
                newTask={newTask}
                onInputChange={onInputChange}
                currentDepartment={currentDepartment}
              />

              <div className="space-y-6">
                <SchedulingConfig 
                  newTask={newTask}
                  onInputChange={onInputChange}
                  extractDayFromDate={extractDayFromDate}
                />
                <TimeWindowConfig 
                  newTask={newTask}
                  onInputChange={onInputChange}
                />
              </div>
            </div>

            <div className={`flex items-center justify-end space-x-4 pt-6 border-t ${colors.border.primary}`}>
              <button
                type="button"
                onClick={onReset}
                className={` px-6 py-3 border rounded-lg font-medium transition-colors ${colors.bg.input} ${colors.text.primary} ${colors.border.primary} hover:opacity-80`}
              >
                Reset Form
              </button>
              
              <button
                type="submit"
                className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white px-8 py-3 rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center space-x-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <span>Create Task</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default TaskCreationForm;
