import React, { createContext, useState, useEffect, useContext } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from './AuthContext';
import { usePushNotifications } from './PushNotificationContext';
import config from '../config/env.js';

export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const { isSupported: pushSupported, isSubscribed: pushSubscribed, subscribe: subscribeToPush } = usePushNotifications();
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isConnected, setIsConnected] = useState(false);

  // Initialize socket connection
  useEffect(() => {
    if (user && localStorage.getItem('token')) {
      const token = localStorage.getItem('token');
      
      const newSocket = io(config.API_BASE_URL, {
        auth: {
          token: token
        },
        transports: ['websocket', 'polling']
      });

      newSocket.on('connect', () => {
        setIsConnected(true);
        
        // Join notifications room
        newSocket.emit('join_notifications', { token });
      });

      newSocket.on('disconnect', () => {
        setIsConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        setIsConnected(false);
      });

      // Listen for new notifications
      newSocket.on('new_notification', (notification) => {
        setNotifications(prev => [notification, ...prev]);
        
        // Show toast notification
        showToastNotification(notification);
      });

      // Listen for unread count updates
      newSocket.on('unread_count_updated', (data) => {
        setUnreadCount(data.count);
      });

      // Listen for notification marked as read
      newSocket.on('notification_marked_read', (data) => {
        setNotifications(prev => 
          prev.map(notif => 
            notif._id === data.notification_id 
              ? { ...notif, read: true }
              : notif
          )
        );
      });

      // Listen for all notifications marked as read
      newSocket.on('all_notifications_marked_read', () => {
        setNotifications(prev =>
          prev.map(notif => ({ ...notif, read: true }))
        );
      });

      // Listen for notification deleted
      newSocket.on('notification_deleted', (data) => {
        setNotifications(prev =>
          prev.filter(notif => notif._id !== data.notification_id)
        );
      });

      // Listen for all notifications cleared
      newSocket.on('all_notifications_cleared', () => {
        setNotifications([]);
        setUnreadCount(0);
      });

      // Listen for notifications data
      newSocket.on('notifications_data', (data) => {
        setNotifications(data.notifications);
        setUnreadCount(data.unread_count);
      });

      // Listen for errors
      newSocket.on('error', (error) => {
        console.error('Socket error:', error);
      });

      setSocket(newSocket);

      return () => {
        newSocket.emit('leave_notifications', { token });
        newSocket.disconnect();
      };
    }
  }, [user]);

  // Show toast notification
  const showToastNotification = (notification) => {
    // Check if browser supports notifications
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/logo_black.svg',
        tag: notification._id
      });
    } else if ('Notification' in window && Notification.permission !== 'denied') {
      // Request permission
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          new Notification(notification.title, {
            body: notification.message,
            icon: '/logo_black.svg',
            tag: notification._id
          });
        }
      });
    }
  };

  // Fetch notifications
  const fetchNotifications = (limit = 50, skip = 0) => {
    if (socket && isConnected) {
      const token = localStorage.getItem('token');
      socket.emit('get_notifications', { token, limit, skip });
    }
  };

  // Mark notification as read
  const markNotificationRead = (notificationId) => {
    if (socket && isConnected) {
      const token = localStorage.getItem('token');
      socket.emit('mark_notification_read', { token, notification_id: notificationId });
    }
  };

  // Mark all notifications as read
  const markAllNotificationsRead = () => {
    if (socket && isConnected) {
      const token = localStorage.getItem('token');
      socket.emit('mark_all_notifications_read', { token });
    }
  };

  // Mark all notifications as read when closing notification section
  const markAllAsReadOnClose = () => {
    if (socket && isConnected) {
      const token = localStorage.getItem('token');
      socket.emit('mark_all_notifications_read', { token });
    }
  };

  // Delete notification
  const deleteNotification = (notificationId) => {
    if (socket && isConnected) {
      const token = localStorage.getItem('token');
      socket.emit('delete_notification', { token, notification_id: notificationId });
    }
  };

  // Delete all notifications
  const deleteAllNotifications = () => {
    if (socket && isConnected) {
      const token = localStorage.getItem('token');
      socket.emit('delete_all_notifications', { token });
    }
  };

  // Request notification permission and setup push notifications on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Auto-subscribe to push notifications when user logs in
  useEffect(() => {
    const autoSubscribeToPush = async () => {
      if (user && pushSupported && !pushSubscribed && Notification.permission === 'granted') {
        try {
          console.log('Auto-subscribing to push notifications...');
          await subscribeToPush();
        } catch (error) {
          console.warn('Auto-subscription to push notifications failed:', error);
        }
      }
    };

    // Delay to ensure push context is ready
    const timer = setTimeout(autoSubscribeToPush, 1000);
    return () => clearTimeout(timer);
  }, [user, pushSupported, pushSubscribed, subscribeToPush]);

  const value = {
    socket,
    notifications,
    unreadCount,
    isConnected,
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    markAllAsReadOnClose,
    deleteNotification,
    deleteAllNotifications,
    showToastNotification
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

// Custom hook to use notification context
export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
