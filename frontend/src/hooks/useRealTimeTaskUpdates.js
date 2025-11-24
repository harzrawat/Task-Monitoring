import { useEffect, useCallback } from 'react';
import { useTaskUpdates } from '../context/TaskContext';

/**
 * Custom hook for handling real-time task updates
 * @param {Function} onTaskUpdate - Callback function to handle task updates
 * @param {Array} dependencies - Dependencies array for the callback
 */
export const useRealTimeTaskUpdates = (onTaskUpdate, dependencies = []) => {
  const { isConnected } = useTaskUpdates();

  const handleTaskUpdate = useCallback((event) => {
    try {
      const updateData = event.detail;
      if (onTaskUpdate) {
        onTaskUpdate(updateData);
      }
    } catch (error) {
      console.error('Error handling task update:', error);
    }
  }, dependencies);

  useEffect(() => {
    // Only listen for custom task update events if onTaskUpdate is provided
    if (onTaskUpdate) {
      window.addEventListener('taskStatusUpdated', handleTaskUpdate);

      return () => {
        window.removeEventListener('taskStatusUpdated', handleTaskUpdate);
      };
    }
  }, [handleTaskUpdate, onTaskUpdate]);

  return { isConnected };
};

/**
 * Hook specifically for updating task lists in real-time
 * @param {Array} tasks - Current tasks array
 * @param {Function} setTasks - Function to update tasks array
 * @param {Function} refreshTasks - Optional function to refresh tasks from server
 */
export const useRealTimeTaskList = (tasks, setTasks, refreshTasks = null) => {
  const handleTaskUpdate = useCallback((updateData) => {
    try {
      const { task_id, new_status, changed_by_name, timestamp } = updateData;
      console.log('useRealTimeTaskList: Received task update:', { task_id, new_status, changed_by_name });

      // Update the task in the current list if it exists
      let taskFound = false;
      if (setTasks) {
        setTasks(prevTasks => {
          return prevTasks.map(task => {
            if (task.task_id === task_id || task._id === task_id) {
              taskFound = true;
              console.log('useRealTimeTaskList: Updated task in list:', task_id);
              return {
                ...task,
                status: new_status,
                last_updated: timestamp,
                last_updated_by: changed_by_name
              };
            }
            return task;
          });
        });
      }

      // Only refresh from server if the task wasn't found in the current list
      // This prevents double loading when the task is already in the list
      if (refreshTasks && !taskFound) {
        // Add a small delay to ensure backend is updated
        setTimeout(() => {
          refreshTasks();
        }, 500);
      }
    } catch (error) {
      console.error('Error updating task list:', error);
    }
  }, [setTasks, refreshTasks]);

  const { isConnected } = useRealTimeTaskUpdates(handleTaskUpdate, [handleTaskUpdate]);

  return { isConnected };
};