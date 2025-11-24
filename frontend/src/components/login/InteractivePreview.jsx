import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Plus, CheckCircle, Users, Building2, ArrowRight } from 'lucide-react';
import NotificationAnimation from './NotificationAnimation';
import TaskCreationAnimation from './TaskCreationAnimation';
import TaskStatusChangeAnimation from './TaskStatusChangeAnimation';
import UserManagementAnimation from './UserManagementAnimation';
import DepartmentChangeAnimation from './DepartmentChangeAnimation';

const InteractivePreview = () => {
  const [currentPreview, setCurrentPreview] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const previews = [
    
    {
      id: 2,
      title: "Task Creation",
      description: "Create and assign tasks with detailed scheduling and team collaboration features",
      icon: Plus,
      color: "from-green-500 to-emerald-500",
      component: TaskCreationAnimation,
      stats: { tasksCreated: "1,200+", efficiency: "90% faster" }
    },
    {
      id: 3,
      title: "Status Management",
      description: "Track and update task statuses with real-time visual feedback and team coordination",
      icon: CheckCircle,
      color: "from-purple-500 to-pink-500",
      component: TaskStatusChangeAnimation,
      stats: { updates: "5,000+", accuracy: "99.8%" }
    },
    {
      id: 1,
      title: "Real-time Notifications",
      description: "Stay updated with instant notifications for task updates, assignments, and system alerts",
      icon: Bell,
      color: "from-blue-500 to-cyan-500",
      component: NotificationAnimation,
      stats: { notifications: "50+", responseTime: "< 1s" }
    },
    {
      id: 4,
      title: "User Management",
      description: "Manage team members, roles, and permissions with intuitive controls and security",
      icon: Users,
      color: "from-orange-500 to-red-500",
      component: UserManagementAnimation,
      stats: { users: "150+", departments: "12" }
    },
    {
      id: 5,
      title: "Department Organization",
      description: "Organize teams into departments with custom settings and member management",
      icon: Building2,
      color: "from-indigo-500 to-purple-500",
      component: DepartmentChangeAnimation,
      stats: { departments: "12", members: "150+" }
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPreview((prev) => (prev + 1) % previews.length);
    }, 15000); // Each preview stays visible for 15 seconds

    return () => clearInterval(interval);
  }, []);

  const currentPreviewData = previews[currentPreview];
  const IconComponent = currentPreviewData?.icon;
  const PreviewComponent = currentPreviewData?.component;

  return (
    <div className="relative w-full h-full">
      <div className="relative bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
        {/* Browser Header */}
        <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-200">
          <div className="flex gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          </div>
          <div className="flex-1 text-center text-sm text-gray-600 font-medium">
            Task Management Dashboard Preview
          </div>
        </div>

        {/* Preview Content */}
        <div className="relative min-h-[900px] overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPreview}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0"
            >
              {/* Preview Header */}
              <div className={`bg-gradient-to-r ${currentPreviewData.color} px-6 py-4`}>
                <div className="flex items-center gap-3 mb-2">
                  <motion.div
                    className="bg-white/20 rounded-lg p-2"
                    animate={{ rotate: [0, 360] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  >
                    <IconComponent size={20} color="white" />
                  </motion.div>
                  <div>
                    <h3 className="text-white font-semibold text-lg">
                      {currentPreviewData.title}
                    </h3>
                    <p className="text-white/80 text-sm">
                      {currentPreviewData.description}
                    </p>
                  </div>
                </div>
                
                {/* Stats */}
                {/* <div className="flex gap-4">
                  {Object.entries(currentPreviewData.stats).map(([key, value], index) => (
                    <motion.div
                      key={key}
                      className="bg-white/20 backdrop-blur-sm rounded-lg px-3 py-2"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 + 0.3 }}
                    >
                      <div className="text-white text-xs font-medium capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </div>
                      <div className="text-white text-sm font-bold">
                        {value}
                      </div>
                    </motion.div>
                  ))}
                </div> */}
              </div>

              {/* Animation Component */}
              <div className="pt-4 px-6 pb-6 bg-gray-50 min-h-[800px] flex items-start justify-center">
                <div className="w-full max-w-6xl">
                  <PreviewComponent />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Preview Navigation */}
        <div className="flex justify-center gap-2 py-4 bg-gray-50">
          {previews.map((preview, index) => (
            <button
              key={index}
              onClick={() => setCurrentPreview(index)}
              className={`rounded-full transition-all duration-300 hover:scale-110 ${
                index === currentPreview 
                  ? 'bg-blue-600 w-8 h-2' 
                  : 'bg-gray-300 w-2 h-2 hover:bg-gray-400'
              }`}
              title={preview.title}
            />
          ))}
        </div>
      </div>


    </div>
  );
};

export default InteractivePreview;
