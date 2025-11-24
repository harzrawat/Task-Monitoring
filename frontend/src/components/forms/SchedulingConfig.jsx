import React from 'react';
import { useTheme } from '../../context/ThemeContext';

const SchedulingConfig = ({ 
  newTask, 
  onInputChange,
  extractDayFromDate 
}) => {
  const { colors } = useTheme();

  return (
    <div className="space-y-6">
      <div className="flex items-center mb-5">
        <div className="w-2 h-8 bg-gradient-to-b from-purple-500 to-purple-600 rounded-full mr-4"></div>
        <h2 className="text-xl font-semibold text-purple-500 underline">Schedule Configuration</h2>
      </div>

      {/* Scheduling Mode Selection */}
      <div className="border-1 border-gray-400 rounded-2xl p-4">
        <label className={`block text-sm font-medium ${colors.text.primary} mb-3`}>
          Scheduling Mode *
        </label>
        <div className="flex space-x-4">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="radio"
              name="schedulingMode"
              value="days"
              checked={newTask.schedulingMode === 'days'}
              onChange={(e) => onInputChange('schedulingMode', e.target.value)}
              className="w-4 h-4 text-purple-600 focus:ring-purple-500"
            />
            <span className={`text-sm ${colors.text.primary}`}>Select Days & Repeat</span>
          </label>
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="radio"
              name="schedulingMode"
              value="dates"
              checked={newTask.schedulingMode === 'dates'}
              onChange={(e) => onInputChange('schedulingMode', e.target.value)}
              className="w-4 h-4 text-purple-600 focus:ring-purple-500"
            />
            <span className={`text-sm ${colors.text.primary}`}>Select Specific Dates</span>
          </label>
        </div>
      </div>

      {/* Days Mode */}
      {newTask.schedulingMode === 'days' && (
        <>
          {/* Repeat toggle */}
          <div className="border-1 border-gray-400 rounded-2xl p-4">
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={newTask.repeat}
                onChange={(e) => onInputChange('repeat', e.target.checked)}
                className="w-5 h-5 rounded-4xl border-gray-300 text-purple-600 focus:ring-purple-500 focus:ring-2"
              />
              <div>
                <span className={`text-sm font-medium ${colors.text.primary}`}>
                  Repeat Weekly
                </span>
                <p className="text-xs text-gray-500">
                  {newTask.repeat 
                    ? "Task will repeat every week on selected days" 
                    : "Task will appear only on selected days lying within 7 days of task creation"}
                </p>
              </div>
            </label>
          </div>

          {/* Days of week selector */}
          <div className="border-1 border-gray-400 rounded-2xl p-4">
            <label className={`block text-sm font-medium ${colors.text.secondary} mb-2`}>
              Active Days *
            </label>
            <div className="grid grid-cols-7 gap-2 pb-1">
              {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(day => (
                <label key={day} className="flex flex-col items-center space-y-2 cursor-pointer group">
                <div className={`w-12 h-12 rounded-full border-2 transition-all duration-200 flex items-center justify-center ${
                    newTask.days.includes(day) 
                      ? 'bg-purple-500 border-purple-500 text-white shadow-lg' 
                      : `border-gray-300 ${colors.text.primary} hover:border-purple-300 hover:bg-purple-50`
                  }`}>
                <input
                    type="checkbox"
                    checked={newTask.days.includes(day)}
                    onChange={(e) => {
                      const updatedDays = e.target.checked 
                        ? [...newTask.days, day]
                        : newTask.days.filter(d => d !== day);
                      onInputChange('days', updatedDays);
                    }}
                    className="sr-only"
                  />
                  <span className="text-sm font-medium">{day.slice(0, 3)}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Dates Mode */}
      {newTask.schedulingMode === 'dates' && (
        <div className="border-1 border-gray-400 rounded-2xl p-4">
          <label className={`block text-sm font-medium ${colors.text.primary} mb-2`}>
            Select Specific Date *
          </label>
          
          <input
            type="date"
            value={newTask.selectedDate}
            onChange={(e) => onInputChange('selectedDate', e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            className={`${colors.text.primary} w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors ${colors.bg.input} ${colors.border.primary}`}
            required
          />
          
          {/* Display selected date info */}
          {newTask.selectedDate && (
            <div className="mt-3 p-2 bg-purple-50 rounded-lg">
              <p className={`text-xs font-medium text-purple-600 mb-1`}>Task Details:</p>
              <p className="text-xs text-gray-600">
                • Date: {new Date(newTask.selectedDate).toLocaleDateString()}
              </p>
              <p className="text-xs text-gray-600">
                • Day: {extractDayFromDate(newTask.selectedDate)[0]}
              </p>
              <p className="text-xs text-gray-600">
                • Repeat: Disabled (one-time task)
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SchedulingConfig;
