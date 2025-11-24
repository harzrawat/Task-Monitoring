import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, CheckCircle, AlertCircle, Info, X } from 'lucide-react';

const NotificationAnimation = () => {
  const [notifications, setNotifications] = useState([]);
  const [isAnimating, setIsAnimating] = useState(false);

  const notificationTypes = [
    {
      id: 1,
      type: 'success',
      title: 'Task Completed',
      message: 'API deployment task has been successfully completed',
      icon: CheckCircle,
      color: 'bg-green-500',
      textColor: 'text-green-800',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
    {
      id: 2,
      type: 'warning',
      title: 'Task Overdue',
      message: 'Database update task is approaching deadline',
      icon: AlertCircle,
      color: 'bg-yellow-500',
      textColor: 'text-yellow-800',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200'
    },
    {
      id: 3,
      type: 'info',
      title: 'New Assignment',
      message: 'You have been assigned a new task: Code Review',
      icon: Info,
      color: 'bg-blue-500',
      textColor: 'text-blue-800',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    {
      id: 4,
      type: 'error',
      title: 'Task Failed',
      message: 'Production deployment failed - requires immediate attention',
      icon: AlertCircle,
      color: 'bg-red-500',
      textColor: 'text-red-800',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200'
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      if (!isAnimating && notifications.length < 3) {
        const randomNotification = notificationTypes[Math.floor(Math.random() * notificationTypes.length)];
        const newNotification = {
          ...randomNotification,
          id: Date.now(),
          timestamp: new Date()
        };
        
        setNotifications(prev => [...prev, newNotification]);
        
        // Auto remove after 4 seconds
        setTimeout(() => {
          setNotifications(prev => prev.filter(n => n.id !== newNotification.id));
        }, 4000);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [notifications.length, isAnimating]);

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <div className="absolute top-4 right-4 z-50 space-y-2 max-w-sm">
      <AnimatePresence>
        {notifications.map((notification, index) => {
          const IconComponent = notification.icon;
          return (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, x: 300, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 300, scale: 0.8 }}
              transition={{ 
                duration: 0.4,
                delay: index * 0.1,
                ease: "easeOut"
              }}
              className={`${notification.bgColor} ${notification.borderColor} border rounded-lg p-4 shadow-lg backdrop-blur-sm`}
            >
              <div className="flex items-start gap-3">
                <motion.div
                  className={`${notification.color} rounded-full p-1.5`}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                >
                  <IconComponent size={16} color="white" />
                </motion.div>
                
                <div className="flex-1 min-w-0">
                  <motion.h4
                    className={`${notification.textColor} font-semibold text-sm`}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    {notification.title}
                  </motion.h4>
                  <motion.p
                    className="text-gray-600 text-xs mt-1"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    {notification.message}
                  </motion.p>
                </div>
                
                <motion.button
                  onClick={() => removeNotification(notification.id)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <X size={14} />
                </motion.button>
              </div>
              
              {/* Progress bar */}
              <motion.div
                className="absolute bottom-0 left-0 h-1 bg-gray-200 rounded-b-lg"
                initial={{ width: "100%" }}
                animate={{ width: "0%" }}
                transition={{ duration: 4, ease: "linear" }}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
      </div>
    </div>
  );
};

export default NotificationAnimation;
