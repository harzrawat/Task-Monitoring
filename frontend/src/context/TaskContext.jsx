import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from './AuthContext';
import { NotificationContext } from './NotificationContext';

export const TaskContext = createContext();

export const TaskProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const notificationContext = useContext(NotificationContext);
  const [taskUpdates, setTaskUpdates] = useState([]);

  // Handle case where NotificationContext might not be available
  const socket = notificationContext?.socket;
  const isConnected = notificationContext?.isConnected;

  const showTaskUpdateToast = useCallback((updateData) => {
    // Only show toast if it's not the current user who made the change
    const currentUserEmail = user?.email;
    if (updateData.changed_by !== currentUserEmail) {
      const message = `Task "${updateData.title}" status changed from "${updateData.old_status}" to "${updateData.new_status}" by ${updateData.changed_by_name}`;
      
      // Create a simple toast notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Task Status Updated', {
          body: message,
          icon: '/logo_black.svg',
          tag: `task-${updateData.task_id}` // Prevent duplicate notifications
        });
      } else {
        // Fallback to console or custom toast
        console.log('Task Update:', message);
      }
    }
  }, [user]);

  const showCommentUpdateToast = useCallback((updateData) => {
    // Only show toast if it's not the current user who made the change
    const currentUserEmail = user?.email;
    if (updateData.added_by !== currentUserEmail) {
      const message = `New comment on task "${updateData.title}" by ${updateData.added_by_name}`;
      
      // Create a simple toast notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('New Task Comment', {
          body: message,
          icon: '/logo_black.svg',
          tag: `comment-${updateData.task_id}-${updateData.timestamp}` // Prevent duplicate notifications
        });
      } else {
        // Fallback to console or custom toast
        console.log('Comment Update:', message);
      }
    }
  }, [user]);

  const handleTaskStatusUpdate = useCallback((updateData) => {
    console.log('Received task status update:', updateData);
    
    // Add to recent updates list (keep last 50)
    setTaskUpdates(prev => {
      const newUpdates = [updateData, ...prev].slice(0, 50);
      return newUpdates;
    });

    // Show toast notification for task updates
    showTaskUpdateToast(updateData);

    // Trigger custom event for components to listen to
    window.dispatchEvent(new CustomEvent('taskStatusUpdated', { 
      detail: updateData 
    }));
  }, [user, showTaskUpdateToast]);

  const handleTaskCommentUpdate = useCallback((updateData) => {
    console.log('Received task comment update:', updateData);
    
    // Add to recent updates list (keep last 50)
    setTaskUpdates(prev => {
      const newUpdates = [updateData, ...prev].slice(0, 50);
      return newUpdates;
    });

    // Show toast notification for comment updates
    showCommentUpdateToast(updateData);

    // Trigger custom event for components to listen to
    window.dispatchEvent(new CustomEvent('taskCommentAdded', { 
      detail: updateData 
    }));
  }, [user, showCommentUpdateToast]);

  // Join task update rooms when socket connects
  useEffect(() => {
    if (socket && isConnected && user) {
      const token = localStorage.getItem('token');
      if (token) {
        // Join task update rooms
        socket.emit('join_task_updates', { token });

        // Listen for task status updates
        socket.on('task_status_updated', handleTaskStatusUpdate);
        // Listen for task comment updates
        socket.on('task_comment_added', handleTaskCommentUpdate);
        socket.on('joined_task_updates', (data) => {
          console.log('Joined task update rooms:', data.message);
          // Set flag to indicate WebSocket is enabled for task updates
          window.taskWebSocketEnabled = true;
        });

        return () => {
          socket.off('task_status_updated', handleTaskStatusUpdate);
          socket.off('task_comment_added', handleTaskCommentUpdate);
          socket.off('joined_task_updates');
          window.taskWebSocketEnabled = false;
        };
      }
    }
  }, [socket, isConnected, user, handleTaskStatusUpdate]);

  const clearTaskUpdates = () => {
    setTaskUpdates([]);
  };

  const value = {
    taskUpdates,
    clearTaskUpdates,
    isConnected
  };

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTaskUpdates = () => {
  const context = useContext(TaskContext);
  if (!context) {
    // Return default values instead of throwing error to prevent crashes
    console.warn('useTaskUpdates must be used within a TaskProvider');
    return {
      taskUpdates: [],
      clearTaskUpdates: () => {},
      isConnected: false
    };
  }
  return context;
};