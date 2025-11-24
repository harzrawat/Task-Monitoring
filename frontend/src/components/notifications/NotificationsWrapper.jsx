import React, { useEffect, useRef, useState } from 'react';
import { useNotifications } from '../../context/NotificationContext';
import { useTheme } from '../../context/ThemeContext';
import NotificationsList from './NotificationsList';
import PushNotificationSettings from './PushNotificationSettings';

const NotificationsWrapper = ({ isActive }) => {
  const { markAllAsReadOnClose } = useNotifications();
  const { colors } = useTheme();
  const wasActiveRef = useRef(false);
  const [activeSubTab, setActiveSubTab] = useState('notifications');

  useEffect(() => {
    // Track when the notifications tab becomes active
    if (isActive && !wasActiveRef.current) {
      console.log('Notifications tab opened');
      wasActiveRef.current = true;
    }

    // Track when the notifications tab becomes inactive
    if (!isActive && wasActiveRef.current) {
      console.log('Notifications tab closed, marking all as read');
      markAllAsReadOnClose();
      wasActiveRef.current = false;
    }
  }, [isActive, markAllAsReadOnClose]);

  // Only render content when the tab is active
  if (!isActive) {
    return null;
  }

  return (
    <div className="h-full flex flex-col">
      {/* Sub-navigation for notifications */}
      <div className={`flex border-b ${colors.border.primary} ${colors.bg.secondary}`}>
        <button
          onClick={() => setActiveSubTab('notifications')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors duration-200 ${
            activeSubTab === 'notifications'
              ? `${colors.text.primary} border-b-2 border-blue-500`
              : `${colors.text.secondary} hover:${colors.text.primary}`
          }`}
        >
          <div className="flex items-center justify-center space-x-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM11 19H6a2 2 0 01-2-2V7a2 2 0 012-2h8a2 2 0 012 2v4" />
            </svg>
            <span>Notifications</span>
          </div>
        </button>

        <button
          onClick={() => setActiveSubTab('settings')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors duration-200 ${
            activeSubTab === 'settings'
              ? `${colors.text.primary} border-b-2 border-blue-500`
              : `${colors.text.secondary} hover:${colors.text.primary}`
          }`}
        >
          <div className="flex items-center justify-center space-x-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>Push Notification Settings</span>
          </div>
        </button>
      </div>

      {/* Content based on active sub-tab */}
      <div className="flex-1 overflow-hidden">
        {activeSubTab === 'notifications' && <NotificationsList />}
        {activeSubTab === 'settings' && (
          <div className="p-4 overflow-y-auto h-full">
            <PushNotificationSettings />
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsWrapper;
