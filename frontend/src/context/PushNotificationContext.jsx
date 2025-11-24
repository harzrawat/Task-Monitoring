import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from './AuthContext';
import pushService from '../services/pushService.js';

export const PushNotificationContext = createContext();

export const PushNotificationProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [isSupported, setIsSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [permission, setPermission] = useState('default');

  // Check support and initialize
  useEffect(() => {
    const checkSupport = () => {
      const supported = pushService.isSupported();
      setIsSupported(supported);
      
      if (supported && 'Notification' in window) {
        setPermission(Notification.permission);
      }
    };

    checkSupport();
  }, []);

  // Check subscription status when user changes
  useEffect(() => {
    const checkSubscriptionStatus = async () => {
      if (user && isSupported) {
        try {
          setIsLoading(true);
          const status = await pushService.getSubscriptionStatus();
          setIsSubscribed(status.subscribed);
        } catch (error) {
          console.error('Error checking subscription status:', error);
          setIsSubscribed(false);
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsSubscribed(false);
      }
    };

    checkSubscriptionStatus();
  }, [user, isSupported]);

  // Subscribe to push notifications
  const subscribe = useCallback(async () => {
    if (!isSupported) {
      throw new Error('Push notifications are not supported');
    }
    if (!user) {
      throw new Error('User must be logged in to subscribe');
    }
    try {
      setIsLoading(true);
      await pushService.subscribe();
      setIsSubscribed(true);
      setPermission('granted');
    } catch (error) {
      console.error('Error subscribing to push notifications:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [isSupported, user]);

  // Automatically subscribe if permission is granted and user is not subscribed
  useEffect(() => {
    const autoSubscribe = async () => {
      if (isSupported && user && permission === 'granted' && !isSubscribed && !isLoading) {
        console.log('Permission already granted. Automatically subscribing...');
        await subscribe();
      }
    };
    autoSubscribe();
  }, [isSupported, user, permission, isSubscribed, isLoading, subscribe]);

  // Request permission
  const requestPermission = useCallback(async () => {
    try {
      const newPermission = await pushService.requestPermission();
      setPermission(newPermission);
      return newPermission;
    } catch (error) {
      console.error('Error requesting permission:', error);
      throw error;
    }
  }, []);

  // Clear all subscriptions (for debugging)
  const clearAllSubscriptions = useCallback(async () => {
    try {
      setIsLoading(true);
      await pushService.clearAllSubscriptions();
      setIsSubscribed(false);
      console.log('All subscriptions cleared successfully');
    } catch (error) {
      console.error('Error clearing subscriptions:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value = {
    isSupported,
    isSubscribed,
    isLoading,
    permission,
    subscribe,
    requestPermission,
    clearAllSubscriptions
  };

  return (
    <PushNotificationContext.Provider value={value}>
      {children}
    </PushNotificationContext.Provider>
  );
};

// Custom hook to use push notification context
export const usePushNotifications = () => {
  const context = useContext(PushNotificationContext);
  if (!context) {
    throw new Error('usePushNotifications must be used within a PushNotificationProvider');
  }
  return context;
};
