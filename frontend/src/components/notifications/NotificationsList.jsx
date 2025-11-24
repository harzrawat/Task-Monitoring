import React, { useState, useEffect } from 'react';
import { useNotifications } from '../../context/NotificationContext';
import { useTheme } from '../../context/ThemeContext';
import { convertUTCToLocalDate } from '../../utils/timezoneUtils';

const NotificationsList = ({ onClose }) => {
  const {
    notifications,
    unreadCount,
    fetchNotifications,
    deleteNotification,
    deleteAllNotifications,
    markAllAsReadOnClose,
    isConnected
  } = useNotifications();

  const { colors } = useTheme();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch notifications when component mounts
    console.log('NotificationsList mounted, fetching notifications...');
    console.log('Socket connected:', isConnected);
    console.log('Current notifications:', notifications);
    console.log('Unread count:', unreadCount);
    fetchNotifications();

    // Cleanup function - mark all as read when component unmounts
    return () => {
      console.log('NotificationsList unmounting, marking all as read...');
      markAllAsReadOnClose();
    };
  }, []);

  const handleDeleteNotification = async (notificationId) => {
    if (window.confirm('Are you sure you want to delete this notification?')) {
      deleteNotification(notificationId);
    }
  };

  const handleClearAll = async () => {
    if (window.confirm('Are you sure you want to clear all notifications?')) {
      deleteAllNotifications();
    }
  };

  const formatTimeAgo = (dateString) => {
    // Convert UTC dateString to local timezone
    const localDate = convertUTCToLocalDate(dateString);
    if (!localDate) return 'Unknown';
    
    const now = new Date();
    const diffInSeconds = Math.floor((now - localDate) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    
    return localDate.toLocaleDateString();
  };

  const getNotificationIcon = (type) => {
    const iconClasses = "w-5 h-5";

    switch (type) {
      case 'task_status_change':
        return (
          <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-full">
            <svg className={`${iconClasses} text-blue-600 dark:text-blue-400`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        );
      case 'task_assignment':
        return (
          <div className="p-2 bg-green-100 dark:bg-green-900 rounded-full">
            <svg className={`${iconClasses} text-green-600 dark:text-green-400`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
        );
      case 'temporary_assignment':
        return (
          <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-full">
            <svg className={`${iconClasses} text-orange-600 dark:text-orange-400`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        );
      case 'admin_task_update':
        return (
          <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-full">
            <svg className={`${iconClasses} text-purple-600 dark:text-purple-400`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
        );
      case 'admin_temporary_assignment':
        return (
          <div className="p-2 bg-indigo-100 dark:bg-indigo-900 rounded-full">
            <svg className={`${iconClasses} text-indigo-600 dark:text-indigo-400`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 9l2 2 4-4" />
            </svg>
          </div>
        );
      default:
        return (
          <div className={`p-2 ${colors.bg.tertiary} rounded-full`}>
            <svg className={`${iconClasses} ${colors.text.secondary}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM11 19H6a2 2 0 01-2-2V7a2 2 0 012-2h8a2 2 0 012 2v4m-5 8V9a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h3z" />
            </svg>
          </div>
        );
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className={`flex items-center justify-between p-4 border-b ${colors.border.primary} ${colors.bg.secondary}`}>
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-lg">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM11 19H6a2 2 0 01-2-2V7a2 2 0 012-2h8a2 2 0 012 2v4m-5 8V9a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h3z" />
            </svg>
          </div>
          <div>
            <h1 className={`text-xl font-bold ${colors.text.primary}`}>Notifications</h1>
            {unreadCount > 0 && (
              <p className={`text-sm ${colors.text.secondary}`}>
                {unreadCount} unread notification{unreadCount > 1 ? 's' : ''}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Connection Status */}
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></div>
            <span className={`text-xs ${colors.text.secondary} hidden sm:inline`}>
              {isConnected ? 'Live' : 'Offline'}
            </span>
          </div>

          {/* Clear All Button */}
          {notifications.length > 0 && (
            <button
              onClick={handleClearAll}
              className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors duration-200 text-sm font-medium flex items-center space-x-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              <span className="hidden sm:inline">Clear All</span>
            </button>
          )}
        </div>
      </div>

      {/* Notifications List */}
      <div className={`flex-1 overflow-y-auto scrollbar-thin ${colors.bg.primary}`}>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className={`w-20 h-20 mx-auto mb-6 ${colors.bg.tertiary} rounded-full flex items-center justify-center`}>
              <svg className={`w-10 h-10 ${colors.text.secondary}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM11 19H6a2 2 0 01-2-2V7a2 2 0 012-2h8a2 2 0 012 2v4m-5 8V9a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h3z" />
              </svg>
            </div>
            <h3 className={`text-lg font-semibold ${colors.text.primary} mb-2`}>All caught up!</h3>
            <p className={`${colors.text.secondary} max-w-sm mx-auto`}>
              No new notifications. We'll notify you when something important happens.
            </p>
          </div>
        ) : (
          <div className="space-y-2 p-4">
            {notifications.map((notification) => (
              <div
                key={notification._id}
                className={`p-4 rounded-xl border transition-all duration-200 ${colors.interactive.hover} ${
                  notification.read
                    ? `${colors.bg.card} ${colors.border.light}`
                    : `${colors.bg.card} ${colors.border.primary} ring-1 ring-purple-200 dark:ring-purple-800`
                }`}
              >
                <div className="flex items-start space-x-4">
                  {/* Icon */}
                  <div className="flex-shrink-0">
                    {getNotificationIcon(notification.type)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 pr-4">
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className={`text-sm font-semibold ${
                            notification.read ? colors.text.primary : colors.text.primary
                          }`}>
                            {notification.title}
                          </h3>
                          {!notification.read && (
                            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                          )}
                        </div>
                        <p className={`text-sm leading-relaxed ${
                          notification.read ? colors.text.secondary : colors.text.secondary
                        }`}>
                          {notification.message}
                        </p>

                        {/* Additional Info */}
                        {/* {notification.data && notification.data.task_id && (
                          <div className={`mt-3 text-xs ${colors.text.secondary} ${colors.bg.tertiary} px-2 py-1 rounded-md inline-block`}>
                            <span className="font-medium">Task:</span> {notification.data.task_id}
                            {notification.data.date && (
                              <>
                                <span className="mx-1">•</span>
                                <span>{notification.data.date}</span>
                              </>
                            )}
                          </div>
                        )} */}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col items-end space-y-2">
                        <span className={`text-xs ${colors.text.secondary} whitespace-nowrap`}>
                          {formatTimeAgo(notification.created_at)}
                        </span>
                        <button
                          onClick={() => handleDeleteNotification(notification._id)}
                          className={`p-1.5 rounded-lg ${colors.interactive.hover} text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors duration-200`}
                          title="Delete notification"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Load More Button (if needed) */}
            {notifications.length >= 50 && (
              <div className={`text-center p-4 border-t ${colors.border.primary} mt-4`}>
                <button
                  onClick={() => fetchNotifications(50, notifications.length)}
                  className={`px-6 py-2 ${colors.bg.secondary} ${colors.text.primary} rounded-lg ${colors.interactive.hover} transition-colors duration-200 font-medium`}
                >
                  Load More Notifications
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsList;
