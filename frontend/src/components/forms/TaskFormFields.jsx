import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import ExchangeSelect from '../common/ExchangeSelect';
import UserMultiSelect from '../users/UserMultiSelect';

const TaskFormFields = ({ 
  newTask, 
  onInputChange, 
  currentDepartment 
}) => {
  const { colors } = useTheme();

  return (
    <div className="space-y-6">
      <div className="flex items-center mb-0">
        <div className="w-2 h-8 bg-gradient-to-b from-purple-500 to-purple-600 rounded-full mr-4"></div>
        <h2 className={`text-xl font-semibold text-purple-500 underline`}>Basic Information</h2>
      </div>
      
      {/* Task Title */}
      <div>
        <label className={`block text-sm font-medium ${colors.text.primary} mb-2`}>
          Task Title *
        </label>
        <input
          type="text"
          value={newTask.title}
          onChange={(e) => onInputChange('title', e.target.value)}
          className={` ${colors.text.primary} w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors ${colors.bg.input} ${colors.border.primary}`}
          placeholder="Enter task title..."
          required
        />
      </div>

      {/* Task Description */}
      <div>
        <label className={`block text-sm font-medium ${colors.text.primary} mb-2`}>
          Description *
        </label>
        <textarea
          value={newTask.description}
          onChange={(e) => onInputChange('description', e.target.value)}
          className={`${colors.text.primary} w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors ${colors.bg.input} ${colors.border.primary}`}
          rows="1"
          placeholder="Describe the task in detail..."
        />
      </div>

      {/* Related Info */}
      <div>
        <label className={`block text-sm font-medium ${colors.text.primary} mb-2`}>
          Related Information (URL/Reference)
        </label>
        <input
          type="text"
          value={newTask.related_info}
          onChange={(e) => onInputChange('related_info', e.target.value)}
          className={`${colors.text.primary} w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors ${colors.bg.input} ${colors.border.primary}`}
          placeholder="https://example.com or reference info..."
        />
      </div>

      {/* Exchange */}
      <div>
        <label className={`block text-sm font-medium ${colors.text.primary} mb-2`}>
          Exchange *
        </label>
        <ExchangeSelect
          value={newTask.exchange}
          onChange={(e) => onInputChange('exchange', e.target.value)}
        />
      </div>

      {/* Assign to Users */}
      <div className="md:col-span-2">
        <UserMultiSelect
          selectedUsers={newTask.assigned_to}
          onSelectionChange={(selectedUsers) => onInputChange('assigned_to', selectedUsers)}
          placeholder="Select users to assign this task to..."
          department={currentDepartment}
        />
      </div>
    </div>
  );
};

export default TaskFormFields;
