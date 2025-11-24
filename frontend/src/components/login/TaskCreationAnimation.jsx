import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Calendar, Clock, User, CheckCircle, ArrowRight } from 'lucide-react';

const TaskCreationAnimation = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  const steps = [
    {
      id: 1,
      title: "Task Details",
      description: "Enter task title and description",
      icon: Plus,
      fields: [
        { label: "Title", value: "Deploy Production API", type: "text" },
        { label: "Description", value: "Deploy the latest API version to production environment", type: "textarea" }
      ]
    },
    {
      id: 2,
      title: "Scheduling",
      description: "Set time window and deadline",
      icon: Calendar,
      fields: [
        { label: "Time Window", value: "09:00 - 17:00", type: "time" },
        { label: "Deadline", value: "2024-01-15", type: "date" }
      ]
    },
    {
      id: 3,
      title: "Assignment",
      description: "Assign to team members",
      icon: User,
      fields: [
        { label: "Assigned To", value: "Harsh Rawat, Sanjay VP", type: "select" },
        { label: "Department", value: "TradeOps", type: "select" }
      ]
    }
  ];

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    const stepInterval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev < steps.length - 1) {
          return prev + 1;
        } else {
          setShowSuccess(true);
          clearInterval(stepInterval);
          return prev;
        }
      });
    }, 2000);

    return () => clearInterval(stepInterval);
  }, [isVisible]);

  const currentStepData = steps[currentStep];
  const IconComponent = currentStepData?.icon;

  return (
    <div className="relative w-full">
      <motion.div
        className="bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden max-w-3xl mx-auto"
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ 
          opacity: isVisible ? 1 : 0, 
          scale: isVisible ? 1 : 0.9, 
          y: isVisible ? 0 : 20 
        }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-4">
          <div className="flex items-center gap-3">
            <motion.div
              className="bg-white/20 rounded-lg p-2"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            >
              <Plus size={20} color="white" />
            </motion.div>
            <div>
              <h3 className="text-white font-semibold">Create New Task</h3>
              <p className="text-white/80 text-sm">Step {currentStep + 1} of {steps.length}</p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="px-6 py-3 bg-gray-50">
          <div className="flex items-center gap-2">
            {steps.map((step, index) => (
              <React.Fragment key={step.id}>
                <motion.div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    index <= currentStep 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-gray-200 text-gray-500'
                  }`}
                  animate={index === currentStep ? { scale: [1, 1.1, 1] } : {}}
                  transition={{ duration: 0.5 }}
                >
                  {index < currentStep ? <CheckCircle size={16} /> : index + 1}
                </motion.div>
                {index < steps.length - 1 && (
                  <motion.div
                    className={`flex-1 h-1 rounded ${
                      index < currentStep ? 'bg-blue-500' : 'bg-gray-200'
                    }`}
                    initial={{ width: 0 }}
                    animate={{ width: index < currentStep ? '100%' : '0%' }}
                    transition={{ duration: 0.5 }}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-blue-100 rounded-lg p-2">
                  <IconComponent size={20} color="#3b82f6" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">{currentStepData.title}</h4>
                  <p className="text-gray-600 text-sm">{currentStepData.description}</p>
                </div>
              </div>

              <div className="space-y-3">
                {currentStepData.fields.map((field, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="space-y-1"
                  >
                    <label className="text-sm font-medium text-gray-700">
                      {field.label}
                    </label>
                    <motion.div
                      className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-600"
                      animate={{ 
                        borderColor: ['#e5e7eb', '#3b82f6', '#e5e7eb'],
                        transition: { duration: 1, delay: index * 0.2 }
                      }}
                    >
                      {field.value}
                    </motion.div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Success State */}
        <AnimatePresence>
          {showSuccess && (
            <motion.div
              className="absolute inset-0 bg-white/95 backdrop-blur-sm flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="text-center">
                <motion.div
                  className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200 }}
                >
                  <CheckCircle size={32} color="white" />
                </motion.div>
                <h4 className="text-lg font-semibold text-gray-800 mb-2">Task Created!</h4>
                <p className="text-gray-600 text-sm">Your task has been successfully created and assigned.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Feature callout */}
      <motion.div
        className="absolute -right-8 top-1/2 transform -translate-y-1/2 bg-white rounded-lg shadow-lg p-3 border border-gray-200 max-w-xs z-10"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: isVisible ? 1 : 0, x: isVisible ? 0 : 20 }}
        transition={{ delay: 1.5 }}
      >
        <div className="flex items-center gap-2 mb-1">
          <Clock size={14} color="blue" />
          <span className="text-xs font-medium text-gray-700">Quick Creation</span>
        </div>
        <p className="text-xs text-gray-500">
          Create and assign tasks in just a few clicks with our streamlined interface
        </p>
      </motion.div>
    </div>
  );
};

export default TaskCreationAnimation;
