import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Clock, AlertTriangle, MousePointer2 } from 'lucide-react';

const TaskStatusChangeAnimation = () => {
  const [cursorPosition, setCursorPosition] = useState({ x: -100, y: -100 });
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentTask, setCurrentTask] = useState(0);
  const [showClickEffect, setShowClickEffect] = useState(false);
  const [cursorVisible, setCursorVisible] = useState(false);
  const [tableVisible, setTableVisible] = useState(false);
  const [statusPositions, setStatusPositions] = useState([]);
  
  // Refs for status elements
  const statusRefs = useRef([]);
  const tableRef = useRef(null);

  const tasks = [
    {
      _id: '1',
      title: 'Task1',
      related_info: 'https://google.com',
      success_failure_window: '09:00 - 17:00',
      status: 'pending',
      is_active: true
    },
    {
      _id: '2', 
      title: 'Task2',
      related_info: null,
      success_failure_window: '10:00 - 16:00',
      status: 'success',
      is_active: true
    },
    {
      _id: '3',
      title: 'Task3',
      related_info: 'https://github.com',
      success_failure_window: '14:00 - 18:00',
      status: 'failed',
      is_active: true
    }
  ];

  const statusOptions = ['pending', 'success', 'failed', 'debugging'];
  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    success: 'bg-green-100 text-green-800 border-green-200',
    failed: 'bg-red-100 text-red-800 border-red-200',
    debugging: 'bg-blue-100 text-blue-800 border-blue-200'
  };

  const statusIcons = {
    pending: Clock,
    success: CheckCircle,
    failed: XCircle,
    debugging: AlertTriangle
  };

  const [taskStates, setTaskStates] = useState(tasks);

  // Calculate actual positions of status elements
  const calculateStatusPositions = () => {
    if (!tableRef?.current) return [];
    
    const tableRect = tableRef?.current?.getBoundingClientRect();
    const positions = [];
    
    statusRefs?.current?.forEach((ref, index) => {
      if (ref) {
        const rect = ref?.getBoundingClientRect();
        // Calculate position relative to the table container
        // Status elements are in the rightmost column, so we need to target their center
        const x = rect?.left + rect?.width / 2 - tableRect?.left;
        const y = rect?.top + rect?.height / 2 - tableRect?.top;
        
        console.log(`Status ${index} position:`, { x, y, rect, tableRect });
        
        positions?.push({
          x: Math.round(x),
          y: Math.round(y),
          index
        });
      }
    });
    
    console.log('All calculated positions:', positions);
    return positions;
  };

  // Update animation sequence with calculated positions
  const getAnimationSequence = (positions) => {
    if (!positions?.length) return [];
    
    const firstStatus = positions?.[0];
    const secondStatus = positions?.[1];
    const thirdStatus = positions?.[2];
    
    // If positions are not calculated correctly, use manual positioning for status column
    const getStatusPosition = (index) => {
      if (positions[index]) {
        return positions[index];
      }
      // Fallback: manually position cursor on the right side where status elements are
      const tableWidth = tableRef?.current?.offsetWidth || 800;
      const rowHeight = 80; // Approximate row height
      const statusColumnX = tableWidth - 60; // Right side of table minus some margin
      const statusY = 120 + (index * rowHeight); // Start below header, each row spaced
      
      return { x: statusColumnX, y: statusY };
    };
    
    const firstPos = getStatusPosition(0);
    const secondPos = getStatusPosition(1);
    const thirdPos = getStatusPosition(2);
    
    console.log('Animation positions:', { firstPos, secondPos, thirdPos });
    
    return [
      // Cursor appears from far distance and moves to first task status
      { x: -100, y: -900, action: 'appear', delay: 2000 },
      { x: firstPos?.x, y: firstPos?.y, action: 'move', delay: 1200 },
      { x: firstPos?.x, y: firstPos?.y, action: 'click', delay: 600 },
      // Pause at first status
      { x: firstPos?.x, y: firstPos?.y, action: 'hold', delay: 800 },
      // Move to second task
      { x: secondPos?.x, y: secondPos?.y, action: 'move', delay: 1000 },
      { x: secondPos?.x, y: secondPos?.y, action: 'click', delay: 600 },
      // Pause at second status
      { x: secondPos?.x, y: secondPos?.y, action: 'hold', delay: 800 },
      // Move to third task
      { x: thirdPos?.x, y: thirdPos?.y, action: 'move', delay: 1000 },
      { x: thirdPos?.x, y: thirdPos?.y, action: 'click', delay: 600 },
      // Pause at third status
      { x: thirdPos?.x, y: thirdPos?.y, action: 'hold', delay: 800 },
      // Cursor disappears in distance
      { x: 600, y: -100, action: 'disappear', delay: 3000 }
    ];
  };

  // Show table first, then start cursor animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setTableVisible(true);
    }, 800);

    return () => clearTimeout(timer);
  }, []);

  // Update positions when table becomes visible
  useEffect(() => {
    if (tableVisible && statusRefs?.current?.length > 0) {
      // Longer delay to ensure elements are fully rendered and positioned
      const timer = setTimeout(() => {
        const positions = calculateStatusPositions();
        console.log('Calculated status positions:', positions);
        setStatusPositions(positions);
      }, 300);
      
      return () => clearTimeout(timer);
    }
  }, [tableVisible]);

  // Modified animation effect
  useEffect(() => {
    if (isAnimating || !tableVisible || !statusPositions?.length) return;
    
    setIsAnimating(true);
    let stepIndex = 0;
    
    const animationSequence = getAnimationSequence(statusPositions);

    const executeAnimation = () => {
      if (stepIndex >= animationSequence?.length) {
        setIsAnimating(false);
        setCursorVisible(false);
        // Reset and restart after a pause
        setTimeout(() => {
          setTaskStates(tasks?.map((task, idx) => 
            idx === 0 ? { ...task, status: 'pending' } : 
            idx === 1 ? { ...task, status: 'success' } :
            { ...task, status: 'failed' }
          ));
          setCurrentTask(0);
        }, 3000);
        return;
      }

      const step = animationSequence?.[stepIndex];
      
      setTimeout(() => {
        if (step?.action === 'appear') {
          setCursorVisible(true);
          setCursorPosition({ x: step?.x, y: step?.y });
        } else if (step?.action === 'disappear') {
          setCursorPosition({ x: step?.x, y: step?.y });
          setTimeout(() => setCursorVisible(false), 500);
        } else {
          setCursorPosition({ x: step?.x, y: step?.y });
        }
        
        if (step?.action === 'click') {
          setShowClickEffect(true);
          setTimeout(() => setShowClickEffect(false), 400);
          
          // Simulate status changes based on which status was clicked
          if (stepIndex === 2) { // First task status change
            setTimeout(() => {
              setTaskStates(prev => prev?.map((task, idx) => 
                idx === 0 ? { ...task, status: 'success' } : task
              ));
            }, 300);
          } else if (stepIndex === 5) { // Second task status change  
            setTimeout(() => {
              setTaskStates(prev => prev?.map((task, idx) => 
                idx === 1 ? { ...task, status: 'failed' } : task
              ));
            }, 300);
          } else if (stepIndex === 8) { // Third task status change
            setTimeout(() => {
              setTaskStates(prev => prev?.map((task, idx) => 
                idx === 2 ? { ...task, status: 'debugging' } : task
              ));
            }, 300);
          }
        }
        
        stepIndex++;
        executeAnimation();
      }, step?.delay);
    };

    setTimeout(executeAnimation, 1000);
  }, [isAnimating, tableVisible, statusPositions]);

  // Restart animation every 15 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isAnimating && tableVisible) {
        setTaskStates(tasks);
        setIsAnimating(false);
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [isAnimating, tableVisible]);

  const truncateText = (text, maxLength) => {
    return text?.length > maxLength ? text?.substring(0, maxLength) + '...' : text;
  };

  const formatTimeWindow = (window) => {
    return window;
  };

  const getExchange = (task) => {
    return task?.related_info ? 'Brazil' : 'NSE';
  };

  const getStatusColor = (status) => {
    return statusColors?.[status] || statusColors?.pending;
  };

  const getStatusIcon = (status) => {
    const IconComponent = statusIcons[status] || Clock;
    return <IconComponent size={12} />;
  };

  return (
    <div className="relative w-full">
      {/* Floating Table Container */}
      <motion.div
        ref={tableRef}
        className="relative bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200 max-w-6xl mx-auto"
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ 
          opacity: tableVisible ? 1 : 0, 
          scale: tableVisible ? 1 : 0.9, 
          y: tableVisible ? 0 : 20 
        }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        {/* Table Header */}
        <div className="bg-gray-50 border-b border-gray-200 px-4 py-3">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle size={20} color="#3b82f6" />
            <h3 className="text-lg font-semibold text-gray-800">Task Management</h3>
          </div>
          <div className="grid grid-cols-5 gap-4 text-sm font-medium text-gray-600">
            <div>Title</div>
            <div>Reference</div>
            <div>Active Time</div>
            <div>Exchange</div>
            <div>Status</div>
          </div>
        </div>

        {/* Table Rows */}
        <div className="divide-y divide-gray-100">
          {taskStates?.map((task, index) => (
            <motion.div
              key={task?._id}
              className="p-4 hover:bg-gray-50 transition-colors"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: tableVisible ? 1 : 0, x: tableVisible ? 0 : -20 }}
              transition={{ delay: index * 0.1 + 0.3 }}
            >
              <div className="grid grid-cols-5 gap-4 items-center">
                {/* Title */}
                <div className="text-sm font-medium text-gray-800">
                  {truncateText(task?.title, 30)}
                </div>

                {/* Reference */}
                <div className="text-sm text-gray-600">
                  {task?.related_info ? (
                    <a
                      href={task?.related_info}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 underline"
                      onClick={(e) => e?.preventDefault()}
                    >
                      Link
                    </a>
                  ) : (
                    'N/A'
                  )}
                </div>

                {/* Active Time */}
                <div className="text-sm text-gray-600">
                  {formatTimeWindow(task?.success_failure_window)}
                </div>

                {/* Exchange */}
                <div className="text-sm text-gray-600">
                  {getExchange(task)}
                </div>

                {/* Status */}
                <div className="relative">
                  <motion.div
                    ref={el => statusRefs.current[index] = el}
                    className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full border cursor-pointer transition-all ${getStatusColor(task?.status)}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    animate={task?.status === 'success' ? {
                      scale: [1, 1.1, 1],
                      transition: { duration: 0.5 }
                    } : {}}
                  >
                    {getStatusIcon(task?.status)}
                    {task?.status}
                  </motion.div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Large Animated Cursor */}
        <AnimatePresence>
          {cursorVisible && (
            <motion.div
              className="absolute w-10 h-10 pointer-events-none z-20"
              initial={{ 
                opacity: 0,
                scale: 0.5,
                x: cursorPosition?.x - 20, // Offset to center cursor on target
                y: cursorPosition?.y - 20
              }}
              animate={{
                opacity: 1,
                scale: 1,
                x: cursorPosition?.x - 20,
                y: cursorPosition?.y - 20,
              }}
              exit={{
                opacity: 0,
                scale: 0.5,
                transition: { duration: 0.5 }
              }}
              transition={{
                duration: 0.8,
                ease: "easeInOut"
              }}
            >
              <div className="relative">
                {/* Large Cursor Icon */}
                <MousePointer2 size={32} color="#2563eb" className="drop-shadow-xl filter" />
                
                {/* Enhanced Click Flash Effect */}
                <AnimatePresence>
                  {showClickEffect && (
                    <>
                      {/* Primary flash circle */}
                      <motion.div
                        className="absolute -top-4 -left-4 w-16 h-16 border-4 border-blue-500 rounded-full"
                        initial={{ scale: 0, opacity: 1 }}
                        animate={{ scale: 1.5, opacity: 0 }}
                        exit={{ scale: 1.5, opacity: 0 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                      />
                      {/* Secondary flash circle */}
                      <motion.div
                        className="absolute -top-2 -left-2 w-12 h-12 bg-blue-400/30 rounded-full"
                        initial={{ scale: 0, opacity: 1 }}
                        animate={{ scale: 2, opacity: 0 }}
                        exit={{ scale: 2, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                      />
                      {/* Inner highlight */}
                      <motion.div
                        className="absolute top-1 left-1 w-6 h-6 bg-blue-300/50 rounded-full"
                        initial={{ scale: 1, opacity: 1 }}
                        animate={{ scale: 0, opacity: 0 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      />
                    </>
                  )}
                </AnimatePresence>
                
                {/* Subtle pulsing effect when not clicking */}
                {!showClickEffect && (
                  <motion.div
                    className="absolute -top-2 -left-2 w-12 h-12 border-2 border-blue-400/40 rounded-full"
                    animate={{
                      scale: [1, 1.3, 1],
                      opacity: [0.3, 0.1, 0.3]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      
      {/* Feature callouts - positioned outside the table */}
      <motion.div
        className="absolute -left-8 top-1/4 bg-white rounded-lg shadow-lg p-3 border border-gray-200 max-w-xs z-10"
        initial={{ opacity: 0, x: -25 }}
        animate={{ opacity: tableVisible ? 1 : 0, x: tableVisible ? 0 : -25 }}
        transition={{ delay: 1.5 }}
      >
        <div className="flex items-center gap-2 mb-1">
          <CheckCircle size={14} color="green" />
          <span className="text-xs font-medium text-gray-700">Real-time Updates</span>
        </div>
        <p className="text-xs text-gray-500">
          Watch status changes happen instantly with animated feedback
        </p>
      </motion.div>
      
      <motion.div
        className="absolute -right-8 bottom-1/4 bg-white rounded-lg shadow-lg p-3 border border-gray-200 max-w-xs z-10"
        initial={{ opacity: 0, x: 25 }}
        animate={{ opacity: tableVisible ? 1 : 0, x: tableVisible ? 0 : 25 }}
        transition={{ delay: 2 }}
      >
        <div className="flex items-center gap-2 mb-1">
          <AlertTriangle size={14} color="orange" />
          <span className="text-xs font-medium text-gray-700">Team Collaboration</span>
        </div>
        <p className="text-xs text-gray-500">
          Multiple team members can update task statuses simultaneously
        </p>
      </motion.div>
    </div>
  );
};

export default TaskStatusChangeAnimation;
