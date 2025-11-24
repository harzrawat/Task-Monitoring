import React from 'react';
import { useTheme } from '../../context/ThemeContext';

const TimeWindowConfig = ({ 
  newTask, 
  onInputChange 
}) => {
  const { colors } = useTheme();

  return (
    <>
      {/* Start Time */}
      <div>
        <label className={`block text-sm font-medium ${colors.text.primary} mb-2`}>
          Start Time *
        </label>
        <input
          type="time"
          value={newTask.success_failure_window.start}
          onChange={(e) => onInputChange('success_failure_window.start', e.target.value)}
          className={`${colors.text.primary} w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors ${colors.bg.input} ${colors.border.primary}`}
          required
        />
        <p className={`text-xs ${colors.text.secondary} mt-1`}>Daily start time (e.g., 09:00)</p>
      </div>

      {/* End Time */}
      <div>
        <label className={`block text-sm font-medium ${colors.text.primary} mb-2`}>
          End Time *
        </label>
        <input
          type="time"
          value={newTask.success_failure_window.end}
          onChange={(e) => onInputChange('success_failure_window.end', e.target.value)}
          className={`${colors.text.primary} w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors ${colors.bg.input} ${colors.border.primary}`}
          required
        />
        <p className={`text-xs ${colors.text.secondary} mt-1`}>Daily end time (e.g., 17:00)</p>
      </div>
    </>
  );
};

export default TimeWindowConfig;
