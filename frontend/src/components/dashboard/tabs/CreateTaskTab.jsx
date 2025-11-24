import React from 'react';
import TaskCreationForm from '../../forms/TaskCreationForm';

const CreateTaskTab = ({ 
  newTask, 
  onInputChange, 
  onSubmit, 
  onReset,
  currentDepartment,
  departmentRoles,
  extractDayFromDate,
  getOneDayBefore
}) => {
  return (
    <TaskCreationForm
      newTask={newTask}
      onInputChange={onInputChange}
      onSubmit={onSubmit}
      onReset={onReset}
      currentDepartment={currentDepartment}
      departmentRoles={departmentRoles}
      extractDayFromDate={extractDayFromDate}
      getOneDayBefore={getOneDayBefore}
    />
  );
};

export default CreateTaskTab;
