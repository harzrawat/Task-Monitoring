import config from '../config/env.js';

class PushNotificationService {
  constructor() {
    this.vapidPublicKey = null;
    this.registration = null;
    this.subscription = null;
  }

  // Checking if push notifications are supported
  isSupported() {
    return (
      'serviceWorker' in navigator &&
      'PushManager' in window &&
      'Notification' in window
    );
  }

  // Registering service worker
  async registerServiceWorker() {
    if (!this.isSupported()) {
      throw new Error('Push notifications are not supported in this browser');
    }

    try {
      this.registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/'
      });

      // Wait for service worker to be ready
      await navigator.serviceWorker.ready;

      return this.registration;
    } catch (error) {
      throw error;
    }
  }

  // Get VAPID public key from server
  async getVapidPublicKey() {
    try {
      const response = await fetch(`${config.API_BASE_URL}/push/vapid-public-key`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.msg || 'Failed to get VAPID public key');
      }
      
      this.vapidPublicKey = data.vapid_public_key;
      return this.vapidPublicKey;
    } catch (error) {
      throw error;
    }
  }

  // Convert VAPID key to Uint8Array
  urlBase64ToUint8Array(base64String) {
    try {
      const padding = '='.repeat((4 - base64String.length % 4) % 4);
      const base64 = (base64String + padding)
        .replace(/-/g, '+')
        .replace(/_/g, '/');

      const rawData = window.atob(base64);
      const outputArray = new Uint8Array(rawData.length);

      for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
      }

      return outputArray;
    } catch (error) {
      throw error;
    }
  }

  // Request notification permission
  async requestPermission() {
    if (!('Notification' in window)) {
      throw new Error('This browser does not support notifications');
    }

    const permission = await Notification.requestPermission();
    
    if (permission !== 'granted') {
      throw new Error('Notification permission denied');
    }

    return permission;
  }

  // Subscribe to push notifications
  async subscribe() {
    try {
      if (!this.registration) {
        await this.registerServiceWorker();
      }

      if (!this.vapidPublicKey) {
        await this.getVapidPublicKey();
      }

      // Convert VAPID key to Uint8Array
      const applicationServerKey = this.urlBase64ToUint8Array(this.vapidPublicKey);

      // Request notification permission
      await this.requestPermission();

      // Check if push manager is available
      if (!this.registration.pushManager) {
        throw new Error('Push manager unavailable');
      }

      // Subscribe to push manager
      try {
        this.subscription = await this.registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: applicationServerKey
        });
      } catch (subscribeError) {
        // Handle the case where there's an existing subscription with different VAPID key
        if (subscribeError.name === 'InvalidStateError' &&
            subscribeError.message.includes('different applicationServerKey')) {

          // Get existing subscription and unsubscribe
          const existingSubscription = await this.registration.pushManager.getSubscription();
          if (existingSubscription) {
            await existingSubscription.unsubscribe();

            // Also notify server to remove old subscription
            try {
              await this.unsubscribeFromServer(existingSubscription);
            } catch (serverError) {
              console.error('Failed to unsubscribe old subscription from server', serverError);
              // Continue anyway - we'll create a new one
            }
          }

          // Now try to subscribe again with new VAPID key
          this.subscription = await this.registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: applicationServerKey
          });
        } else {
          // Re-throw other errors
          throw subscribeError;
        }
      }

      // Send subscription to server
      await this.sendSubscriptionToServer(this.subscription);

      return this.subscription;
    } catch (error) {
      throw error;
    }
  }

  // Send subscription to server
  async sendSubscriptionToServer(subscription) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`${config.API_BASE_URL}/push/subscribe`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          subscription: subscription.toJSON(),
          timezone_info: {
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            offset: new Date().getTimezoneOffset()
          }
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.msg || 'Failed to send subscription to server');
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  // Remove subscription from server
  async unsubscribeFromServer(subscription) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      if (!subscription || !subscription.endpoint) {
        console.warn("unsubscribeFromServer called without a subscription object.");
        return;
      }

      const response = await fetch(`${config.API_BASE_URL}/push/unsubscribe`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          endpoint: subscription.endpoint
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.msg || 'Failed to unsubscribe from server');
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  // Unsubscribe from push notifications
  async unsubscribe() {
    try {
      let subscriptionToUnsubscribe = this.subscription;
      if (!subscriptionToUnsubscribe && this.registration && this.registration.pushManager) {
        subscriptionToUnsubscribe = await this.registration.pushManager.getSubscription();
      }

      if (subscriptionToUnsubscribe) {
        // Unsubscribe from browser's push manager
        await subscriptionToUnsubscribe.unsubscribe();

        // Notify server to remove the subscription
        try {
          await this.unsubscribeFromServer(subscriptionToUnsubscribe);
        } catch (serverError) {
          console.error('Failed to unsubscribe from server, but browser subscription is removed.', serverError);
        }
      }

      this.subscription = null;
      return true;
    } catch (error) {
      throw error;
    }
  }

  // Check subscription status
  async getSubscriptionStatus() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return { subscribed: false };
      }

      const response = await fetch(`${config.API_BASE_URL}/push/status`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      return data;
    } catch (error) {
      return { subscribed: false };
    }
  }



  // Get current subscription
  async getCurrentSubscription() {
    try {
      if (!this.registration) {
        await this.registerServiceWorker();
      }

      this.subscription = await this.registration.pushManager.getSubscription();
      return this.subscription;
    } catch (error) {
      return null;
    }
  }

  // Clear all existing subscriptions (for debugging)
  async clearAllSubscriptions() {
    try {
      if (!this.registration) {
        await this.registerServiceWorker();
      }

      // Get and remove any existing subscription
      const existingSubscription = await this.registration.pushManager.getSubscription();
      if (existingSubscription) {
        await existingSubscription.unsubscribe();
      }

      // Remove from server
      try {
        if (existingSubscription) {
          await this.unsubscribeFromServer(existingSubscription);
        }
      } catch (error) {
        // Continue anyway
      }

      this.subscription = null;
      return true;
    } catch (error) {
      throw error;
    }
  }
}

// Export singleton instance
const pushService = new PushNotificationService();
export default pushService;
