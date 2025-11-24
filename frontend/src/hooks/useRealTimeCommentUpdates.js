import { useEffect, useCallback } from 'react';
import { useTaskUpdates } from '../context/TaskContext';

/**
 * Custom hook for handling real-time comment updates
 * @param {Function} onCommentUpdate - Callback function to handle comment updates
 * @param {Array} dependencies - Dependencies array for the callback
 */
export const useRealTimeCommentUpdates = (onCommentUpdate, dependencies = []) => {
  const { isConnected } = useTaskUpdates();

  const handleCommentUpdate = useCallback((event) => {
    try {
      const updateData = event.detail;
      if (onCommentUpdate) {
        onCommentUpdate(updateData);
      }
    } catch (error) {
      console.error('Error handling comment update:', error);
    }
  }, dependencies);

  useEffect(() => {
    // Only listen for custom comment update events if onCommentUpdate is provided
    if (onCommentUpdate) {
      window.addEventListener('taskCommentAdded', handleCommentUpdate);

      return () => {
        window.removeEventListener('taskCommentAdded', handleCommentUpdate);
      };
    }
  }, [handleCommentUpdate, onCommentUpdate]);

  return { isConnected };
};

/**
 * Hook specifically for updating task lists with new comments in real-time
 * @param {Array} tasks - Current tasks array
 * @param {Function} setTasks - Function to update tasks array
 * @param {Function} refreshTasks - Optional function to refresh tasks from server
 */
export const useRealTimeCommentList = (tasks, setTasks, refreshTasks = null) => {
  const handleCommentUpdate = useCallback((updateData) => {
    try {
      const { task_id, comment, added_by_name, timestamp } = updateData;
      console.log('useRealTimeCommentList: Received comment update:', { task_id, added_by_name });

      // Update the task in the current list if it exists
      let taskFound = false;
      if (setTasks) {
        setTasks(prevTasks => {
          return prevTasks.map(task => {
            if (task.task_id === task_id || task._id === task_id) {
              taskFound = true;
              console.log('useRealTimeCommentList: Updated task with new comment:', task_id);
              
              // Add the new comment to the task's comments array
              const updatedComments = [...(task.comments || []), comment];
              
              return {
                ...task,
                comments: updatedComments,
                last_comment_at: timestamp,
                last_comment_by: added_by_name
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
      console.error('Error updating comment list:', error);
    }
  }, [setTasks, refreshTasks]);

  const { isConnected } = useRealTimeCommentUpdates(handleCommentUpdate, [handleCommentUpdate]);

  return { isConnected };
};
