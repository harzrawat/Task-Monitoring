import { useState, useContext } from 'react';
import { createTask } from '../../services/api';
import { convertLocalTimeToGMT } from '../../utils/timezoneUtils';
import { AuthContext } from '../../context/AuthContext';

export const useTaskManagement = (loadTasks, loadScheduledTasks) => {
  const { currentDepartment } = useContext(AuthContext);
  
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    related_info: '',
    exchange: '',
    assigned_to: [],
    success_failure_window: {
      start: '',
      end: ''
    },
    days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
    repeat: true,
    schedulingMode: 'days',
    selectedDate: '',
    customCreationDate: null
  });

  const [taskDetailsEdit, setTaskDetailsEdit] = useState(false);

  // Helper function to extract day from a single date (timezone-safe)
  const extractDayFromDate = (dateStr) => {
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    
    // Parse the date string as YYYY-MM-DD and treat it as UTC to avoid timezone shifts
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day)); // month is 0-indexed
    const dayIndex = date.getUTCDay(); // Use UTC day to avoid timezone shifts
    
    return [dayNames[dayIndex]]; // Return as array to match expected format
  };

  // Helper function to get date one day before (timezone-safe)
  const getOneDayBefore = (dateStr) => {
    // Parse the date string as YYYY-MM-DD and treat it as UTC to avoid timezone shifts
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day)); // month is 0-indexed
    date.setUTCDate(date.getUTCDate() - 1); // Subtract one day in UTC
    return date.toISOString();
  };

  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setNewTask(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else if (field === 'assigned_to') {
      // Handle assigned_to as array
      setNewTask(prev => ({
        ...prev,
        [field]: value
      }));
    } else {
      setNewTask(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleCreateTask = (e) => {
    e.preventDefault();

    // Validate required fields
    if (!newTask.title || !newTask.description || newTask.assigned_to.length === 0) {
      alert('Please fill in all required fields');
      return;
    }

    // Validate scheduling mode
    if (newTask.schedulingMode === 'days') {
      if (newTask.days.length === 0) {
        alert('Please select at least one day');
        return;
      }
    } else if (newTask.schedulingMode === 'dates') {
      if (!newTask.selectedDate) {
        alert('Please select a date');
        return;
      }
    }

    // Prepare task data based on scheduling mode
    let taskData = { ...newTask, department: currentDepartment };
    
    if (newTask.schedulingMode === 'dates') {
      // Extract day from selected date
      taskData.days = extractDayFromDate(newTask.selectedDate);
      taskData.repeat = false;
      
      // Set custom creation date to one day before the selected date
      taskData.customCreationDate = getOneDayBefore(newTask.selectedDate);
    }

    // Convert local times to GMT before sending
    const taskDataWithGMT = {
      ...taskData,
      success_failure_window: {
        start: convertLocalTimeToGMT(taskData.success_failure_window.start),
        end: convertLocalTimeToGMT(taskData.success_failure_window.end)
      }
    };

    // Remove frontend-only fields
    delete taskDataWithGMT.schedulingMode;
    delete taskDataWithGMT.selectedDate;

    createTask(taskDataWithGMT).then(() => {
      alert('Task created successfully');
      resetTaskForm();
      loadTasks(currentDepartment);
      loadScheduledTasks(currentDepartment);
    }).catch((error) => {
      const errorMessage = error.response?.data?.error || error.response?.data?.msg || 'Failed to create task';
      alert(errorMessage);
    });
  };

  const resetTaskForm = () => {
    setNewTask({
      title: '',
      description: '',
      related_info: '',
      exchange: '',
      assigned_to: [],
      success_failure_window: {
        start: '',
        end: ''
      },
      days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
      repeat: true,
      schedulingMode: 'days',
      selectedDate: '',
      customCreationDate: null
    });
  };

  const handleTaskDetailsEdit = () => {
    setTaskDetailsEdit(true);
  };

  const getTaskStats = (tasks) => {
    const total = tasks.length;
    const pending = tasks.filter(t => t.status === 'pending').length;
    const success = tasks.filter(t => t.status === 'success').length;
    const failed = tasks.filter(t => t.status === 'failed').length;
    const missed = tasks.filter(t => t.status === 'missed').length;
    const debugging = tasks.filter(t => t.status === 'debugging').length;
    const active = tasks.filter(t => t.is_active).length;

    return { total, pending, success, failed, missed, debugging, active };
  };

  return {
    newTask,
    taskDetailsEdit,
    extractDayFromDate,
    getOneDayBefore,
    handleInputChange,
    handleCreateTask,
    resetTaskForm,
    handleTaskDetailsEdit,
    getTaskStats,
    setTaskDetailsEdit
  };
};
