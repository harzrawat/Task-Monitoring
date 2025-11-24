import React, { useState } from 'react';
import { usePushNotifications } from '../../context/PushNotificationContext';
import { useTheme } from '../../context/ThemeContext';

const PushNotificationSettings = () => {
  const {
    isSupported,
    isSubscribed,
    isLoading,
    permission,
    subscribe,
    requestPermission,
    clearAllSubscriptions
  } = usePushNotifications();
  
  const { colors } = useTheme();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');



  const handleActivateNotifications = async () => {
    try {
      setError('');
      setSuccess('');

      // First request permission if needed
      if (permission === 'default') {
        await requestPermission();
      }

      // Then subscribe
      await subscribe();
      setSuccess('Push notifications activated successfully!');
    } catch (error) {
      setError(error.message || 'Failed to activate push notifications');
    }
  };

  const handleClearSubscriptions = async () => {
    try {
      setError('');
      setSuccess('');
      await clearAllSubscriptions();
      setSuccess('Push subscriptions cleared successfully! Please refresh the page to re-enable notifications.');
    } catch (error) {
      setError(error.message || 'Failed to clear subscriptions');
    }
  };

  if (!isSupported) {
    return (
      <div className="p-4 rounded-lg border" style={{ 
        backgroundColor: colors.cardBackground,
        borderColor: colors.border,
        color: colors.text
      }}>
        <h3 className="text-lg font-semibold mb-2">Push Notifications</h3>
        <p className="text-yellow-600">
          Push notifications are not supported in this browser.
        </p>
      </div>
    );
  }

  return (
    <div className={`rounded-lg border shadow-sm ${colors.bg.card} ${colors.border.primary}`}>
      {/* Header */}
      <div className={`p-4 border-b ${colors.border.primary}`}>
        <h3 className={`text-lg font-semibold flex items-center ${colors.text.primary}`}>
          <svg className={`w-5 h-5 mr-2 ${colors.text.secondary}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Push Notification Troubleshoot
        </h3>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Compact Status Display */}
        <div className={`mb-4 p-3 rounded-lg border ${colors.border.primary}`} style={{ backgroundColor: colors.bg.secondary }}>
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <span className={`font-medium mr-2 ${colors.text.primary}`}>Status:</span>
                <span className={`px-2 py-1 rounded text-xs ${
                  isSubscribed
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {isSubscribed ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex items-center">
                <span className={`font-medium mr-2 ${colors.text.primary}`}>Permission:</span>
                <span className={`px-2 py-1 rounded text-xs ${
                  permission === 'granted'
                    ? 'bg-green-100 text-green-700'
                    : permission === 'denied'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {permission === 'granted' ? 'Granted' :
                   permission === 'denied' ? 'Blocked' : 'Default'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <div className={`mb-4 p-3 rounded ${colors.bg.tertiary} ${colors.border.primary} border text-red-700 text-sm`}>
            {error}
          </div>
        )}

        {success && (
          <div className={`mb-4 p-3 rounded ${colors.bg.tertiary} ${colors.border.primary} border text-green-700 text-sm`}>
            {success}
          </div>
        )}

        {/* Manual Activation Section */}
        {!isSubscribed && permission !== 'denied' && (
          <div className="mb-4">
            <div className="flex items-center justify-between">
              <span className={`font-medium ${colors.text.primary}`}>Manual Activation:</span>
              <button
                onClick={handleActivateNotifications}
                disabled={isLoading}
                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-sm"
              >
                {isLoading ? 'Activating...' : 'Activate'}
              </button>
            </div>
          </div>
        )}

        {/* Troubleshooting Section */}
        <div className={`${colors.border.primary} border-t pt-4 mt-4`}>
          <div className="flex items-center justify-between">
            <span className={`font-medium ${colors.text.primary}`}>Troubleshooting:</span>
            <button
              onClick={handleClearSubscriptions}
              disabled={isLoading}
              className={`${colors.bg.secondary} ${colors.text.primary} ${colors.border.primary} px-4 py-2 border rounded-lg hover:${colors.bg.tertiary} disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-sm`}
            >
              {isLoading ? 'Clearing...' : 'Clear Subscriptions'}
            </button>
          </div>
        </div>

        {permission === 'denied' && (
          <div className="mt-4 p-3 rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-800 text-sm">
            <p className="font-medium">Notifications Blocked</p>
            <p>Click the lock icon in your browser's address bar → Change notifications to "Allow" → Refresh page</p>
          </div>
        )}
        
      </div>
    </div>
  );
};

export default PushNotificationSettings;
