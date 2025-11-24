import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, Users, Settings, ArrowRight, CheckCircle, Plus, Edit3, Trash2, ChevronDown, X, Search, Mail } from 'lucide-react';

const DepartmentChangeAnimation = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [currentAction, setCurrentAction] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [showDepartmentDropdown, setShowDepartmentDropdown] = useState(true); // Start with dropdown open to match image
  const [showActionsDropdown, setShowActionsDropdown] = useState(false); // Start closed, can be opened to show options
  const [departmentName, setDepartmentName] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([1, 2]); // Pre-select both users
  const [searchTerm, setSearchTerm] = useState('');
  const [autoPlay, setAutoPlay] = useState(true);
  const [showClickEffect, setShowClickEffect] = useState(false);
  const [ripplePos, setRipplePos] = useState({ x: -1000, y: -1000 });
  const containerRef = useRef(null);
  const actionsButtonRef = useRef(null);
  const firstDepartmentRef = useRef(null);

  const departments = [
    {
      id: 1,
      name: 'Infra',
      description: 'Infrastructure and operations team',
      memberCount: 8,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-800',
      borderColor: 'border-purple-200'
    },
    {
      id: 2,
      name: 'TradeOps',
      description: 'Trading operations and management',
      memberCount: 12,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-800',
      borderColor: 'border-blue-200'
    }
  ];

  const availableUsers = [
    {
      id: 1,
      name: 'Sanjay VP',
      email: 'sanjay.vp@mathisys-india.com',
      selected: true
    },
    {
      id: 2,
      name: 'Harsh Rawat',
      email: 'harzrawat@gmail.com',
      selected: true
    }
  ];

  const actions = [
    {
      id: 1,
      type: 'create',
      title: 'Create Department',
      description: 'Set up a new department with custom settings',
      icon: Plus,
      color: 'bg-green-500'
    },
    {
      id: 2,
      type: 'delete',
      title: 'Delete Department',
      description: 'Remove department and all associated data',
      icon: Trash2,
      color: 'bg-red-500'
    },
    {
      id: 3,
      type: 'manage',
      title: 'Manage Members',
      description: 'Add or remove team members from departments',
      icon: Users,
      color: 'bg-purple-500'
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
    if (!autoPlay) return;

    let cancelled = false;

    const runSequence = async () => {
      while (!cancelled) {
        // Create Department flow
        setCurrentAction(0);
        setTimeout(() => {
          try {
            const containerRect = containerRef.current?.getBoundingClientRect();
            const btnRect = actionsButtonRef.current?.getBoundingClientRect();
            if (containerRect && btnRect) {
              setRipplePos({
                x: btnRect.left - containerRect.left + btnRect.width * 0.8,
                y: btnRect.top - containerRect.top + btnRect.height * 0.2,
              });
            } else {
              setRipplePos({ x: 0, y: 0 });
            }
          } catch (_) {
            setRipplePos({ x: 0, y: 0 });
          }
          setShowClickEffect(true);
          setShowActionsDropdown(true);
          setTimeout(() => setShowClickEffect(false), 250);
        }, 500);
        await new Promise(r => setTimeout(r, 900));
        if (cancelled) break;
        setShowCreateModal(true);
        await new Promise(r => setTimeout(r, 1400));
        if (cancelled) break;
        setShowCreateModal(false);
        setShowActionsDropdown(false);
        await new Promise(r => setTimeout(r, 600));

        // Delete Department flow
        setCurrentAction(1);
        setTimeout(() => {
          try {
            const containerRect = containerRef.current?.getBoundingClientRect();
            const btnRect = actionsButtonRef.current?.getBoundingClientRect();
            if (containerRect && btnRect) {
              setRipplePos({
                x: btnRect.left - containerRect.left + btnRect.width * 0.8,
                y: btnRect.top - containerRect.top + btnRect.height * 0.2,
              });
            } else {
              setRipplePos({ x: 0, y: 0 });
            }
          } catch (_) {
            setRipplePos({ x: 0, y: 0 });
          }
          setShowClickEffect(true);
          setShowActionsDropdown(true);
          setTimeout(() => setShowClickEffect(false), 250);
        }, 300);
        await new Promise(r => setTimeout(r, 800));
        if (cancelled) break;
        setShowDeleteModal(true);
        await new Promise(r => setTimeout(r, 1300));
        if (cancelled) break;
        setShowDeleteModal(false);
        setShowActionsDropdown(false);
        await new Promise(r => setTimeout(r, 600));

        // Manage Members flow
        setCurrentAction(2);
        setTimeout(() => {
          try {
            const containerRect = containerRef.current?.getBoundingClientRect();
            const cardRect = firstDepartmentRef.current?.getBoundingClientRect();
            if (containerRect && cardRect) {
              setRipplePos({
                x: cardRect.left - containerRect.left + cardRect.width - 40,
                y: cardRect.top - containerRect.top + 24,
              });
            } else {
              setRipplePos({ x: 0, y: 0 });
            }
          } catch (_) {
            setRipplePos({ x: 0, y: 0 });
          }
          setShowClickEffect(true);
          setTimeout(() => setShowClickEffect(false), 250);
          setSelectedDepartment(departments[0]);
          setShowModal(true);
        }, 400);
        await new Promise(r => setTimeout(r, 1500));
        if (cancelled) break;
        setShowModal(false);
        await new Promise(r => setTimeout(r, 900));
      }
    };

    runSequence();

    return () => { cancelled = true; };
  }, [isVisible]);

  const currentActionData = actions[currentAction];
  const IconComponent = currentActionData?.icon;

  const handleUserToggle = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleRemoveUser = (userId) => {
    setSelectedUsers(prev => prev.filter(id => id !== userId));
  };

  const filteredUsers = availableUsers.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="relative w-full" ref={containerRef}>
      <motion.div
        className="bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden max-w-6xl mx-auto"
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ 
          opacity: isVisible ? 1 : 0, 
          scale: isVisible ? 1 : 0.9, 
          y: isVisible ? 0 : 20 
        }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-500 to-cyan-600 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div
                className="bg-white/20 rounded-lg p-2"
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              >
                <Building2 size={20} color="white" />
              </motion.div>
              <div>
                <h3 className="text-white font-semibold text-xl">Department Management</h3>
                <p className="text-white/80 text-sm">Organize teams and manage department settings</p>
              </div>
            </div>
            
            {/* Action Indicator */}
            <motion.div
              className="flex items-center gap-2 bg-white/20 rounded-lg px-3 py-2"
              key={currentAction}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <IconComponent size={16} color="white" />
              <span className="text-white text-sm font-medium">{currentActionData.title}</span>
            </motion.div>
          </div>
        </div>

        {/* Action Progress */}
        <div className="px-6 py-3 bg-gray-50">
          <div className="flex items-center gap-2">
            {actions.map((action, index) => (
              <React.Fragment key={action.id}>
                <motion.div
                  className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    index <= currentAction 
                      ? action.color 
                      : 'bg-gray-200'
                  }`}
                  animate={index === currentAction ? { scale: [1, 1.2, 1] } : {}}
                  transition={{ duration: 0.5 }}
                >
                  {index < currentAction ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2 }}
                    >
                      <CheckCircle size={12} color="white" />
                    </motion.div>
                  ) : (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  )}
                </motion.div>
                {index < actions.length - 1 && (
                  <motion.div
                    className={`flex-1 h-1 rounded ${
                      index < currentAction ? action.color : 'bg-gray-200'
                    }`}
                    initial={{ width: 0 }}
                    animate={{ width: index < currentAction ? '100%' : '0%' }}
                    transition={{ duration: 0.5 }}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Department Management Interface */}
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-800">User Management</h2>
              <p className="text-sm mt-1 text-gray-600">Manage all users</p>
            </div>
            
                        {/* Department Actions Dropdown */}
            <div className="relative">
              <motion.button
                onClick={() => setShowActionsDropdown(!showActionsDropdown)}
                className="bg-purple-600 text-white hover:bg-purple-700 px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                ref={actionsButtonRef}
              >
                <span>Department Actions</span>
                <ChevronDown size={16} />
              </motion.button>
              
              <AnimatePresence>
                {showActionsDropdown && (
                  <motion.div
                    className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-50 border border-gray-200"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <div className="py-1">
                      <button
                        onClick={() => {
                          setShowCreateModal(true);
                          setShowActionsDropdown(false);
                        }}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                      >
                        Create Department
                      </button>
                      <div className="border-t border-gray-200">
                        <button
                          onClick={() => {
                            setShowDeleteModal(true);
                            setShowActionsDropdown(false);
                          }}
                          className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                        >
                          Delete Department
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Department Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Department</label>
            <div className="relative">
              <motion.button
                onClick={() => setShowDepartmentDropdown(!showDepartmentDropdown)}
                className="w-full text-left border border-purple-300 rounded-lg px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                whileHover={{ borderColor: '#9333ea' }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-gray-900 font-medium">Infra</span>
                  <motion.div
                    animate={{ rotate: showDepartmentDropdown ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown size={20} className="text-gray-500" />
                  </motion.div>
                </div>
              </motion.button>
              
              <AnimatePresence>
                {showDepartmentDropdown && (
                  <motion.div
                    className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <div className="py-2">
                      {departments.map((dept) => (
                        <button
                          key={dept.id}
                          className={`w-full text-left px-4 py-3 flex items-center space-x-3 ${
                            dept.name === 'Infra' 
                              ? 'bg-purple-50 text-purple-700' 
                              : 'hover:bg-gray-50 text-gray-900'
                          }`}
                        >
                          <div className={`w-2 h-2 rounded-full ${
                            dept.name === 'Infra' ? 'bg-purple-500' : 'bg-gray-300'
                          }`} />
                          <span className="font-medium">{dept.name}</span>
                          {dept.name === 'Infra' && (
                            <svg className="w-4 h-4 text-purple-500 ml-auto" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Department List */}
          <div className="space-y-4">
            {departments.map((department, index) => (
              <motion.div
                key={department.id}
                className={`${department.bgColor} ${department.borderColor} border rounded-lg p-4 hover:shadow-md transition-all cursor-pointer`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: isVisible ? 1 : 0, x: isVisible ? 0 : -20 }}
                transition={{ delay: index * 0.1 + 0.3 }}
                whileHover={{ scale: 1.02 }}
                onClick={() => {
                  setSelectedDepartment(department);
                  setShowModal(true);
                }}
                ref={index === 0 ? firstDepartmentRef : undefined}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {/* Department Icon */}
                    <motion.div
                      className={`${department.color} rounded-lg p-3`}
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <Building2 size={20} color="white" />
                    </motion.div>
                    
                    {/* Department Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className={`${department.textColor} font-semibold`}>
                          {department.name}
                        </h4>
                        <span className={`${department.textColor} bg-white/50 px-2 py-1 text-xs font-medium rounded-full`}>
                          {department.memberCount} members
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm">
                        {department.description}
                      </p>
                    </div>
                  </div>
                  
                  {/* Action Arrow */}
                  <motion.div
                    className="text-gray-400"
                    whileHover={{ x: 5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <ArrowRight size={16} />
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Create Department Modal */}
        <AnimatePresence>
          {showCreateModal && (
            <motion.div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreateModal(false)}
            >
              <motion.div
                className="bg-white rounded-xl p-6 shadow-2xl max-w-md w-full mx-4 max-h-[80vh] overflow-y-auto"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Create New Department</h3>
                  <button
                    onClick={() => setShowCreateModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Department Name */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department Name *
                  </label>
                  <input
                    type="text"
                    value={departmentName}
                    onChange={(e) => setDepartmentName(e.target.value)}
                    placeholder="New Department"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                {/* Assign Users */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Assign Users
                  </label>
                  
                  {/* Selected Users */}
                  <div className="border border-gray-300 rounded-lg p-3 mb-3 min-h-[60px] bg-white">
                    {selectedUsers.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {availableUsers.filter(user => selectedUsers.includes(user.id)).map(user => (
                          <span
                            key={user.id}
                            className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm font-medium"
                          >
                            {user.name}
                            <button
                              onClick={() => handleRemoveUser(user.id)}
                              className="text-blue-600 hover:text-blue-800 ml-1"
                            >
                              <X size={12} />
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className="text-gray-400 text-sm">No users selected</div>
                    )}
                  </div>

                  {/* Search Users */}
                  <div className="relative">
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search users..."
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <Search size={16} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  </div>

                  {/* User List */}
                  <div className="mt-2 border border-gray-200 rounded-lg max-h-32 overflow-y-auto bg-white shadow-sm">
                    {filteredUsers.map(user => (
                      <div
                        key={user.id}
                        className="flex items-center space-x-3 p-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                      >
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(user.id)}
                          onChange={() => handleUserToggle(user.id)}
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <motion.button
                    className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors"
                    onClick={() => setShowCreateModal(false)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors"
                    onClick={() => setShowCreateModal(false)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Create Department
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Delete Department Modal */}
        <AnimatePresence>
          {showDeleteModal && (
            <motion.div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDeleteModal(false)}
            >
              <motion.div
                className="bg-white rounded-xl p-6 shadow-2xl max-w-md w-full mx-4"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="text-center">
                  <motion.div
                    className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200 }}
                  >
                    <Trash2 size={32} color="white" />
                  </motion.div>
                  
                  <h4 className="text-lg font-semibold text-gray-800 mb-2">
                    Delete Department
                  </h4>
                  <p className="text-gray-600 text-sm mb-4">
                    This action cannot be undone. All department data and member assignments will be permanently removed.
                  </p>
                  
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                    <p className="text-sm text-red-700">
                      <strong>Warning:</strong> This will delete all tasks and user assignments associated with the department.
                    </p>
                  </div>
                  
                  <div className="flex gap-3">
                    <motion.button
                      className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors"
                      onClick={() => setShowDeleteModal(false)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Cancel
                    </motion.button>
                    <motion.button
                      className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                      onClick={() => setShowDeleteModal(false)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Delete Department
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Modal */}
        <AnimatePresence>
          {showModal && selectedDepartment && (
            <motion.div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
            >
              <motion.div
                className="bg-white rounded-xl p-6 shadow-2xl max-w-sm w-full mx-4"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="text-center">
                  <motion.div
                    className={`w-16 h-16 ${currentActionData.color} rounded-full flex items-center justify-center mx-auto mb-4`}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200 }}
                  >
                    <IconComponent size={32} color="white" />
                  </motion.div>
                  
                  <h4 className="text-lg font-semibold text-gray-800 mb-2">
                    {currentActionData.title}
                  </h4>
                  <p className="text-gray-600 text-sm mb-4">
                    {currentActionData.description}
                  </p>
                  
                  <div className={`${selectedDepartment.bgColor} ${selectedDepartment.borderColor} border rounded-lg p-3 mb-4`}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`${selectedDepartment.color} rounded p-1`}>
                        <Building2 size={16} color="white" />
                      </div>
                      <h5 className={`${selectedDepartment.textColor} font-semibold`}>
                        {selectedDepartment.name}
                      </h5>
                    </div>
                    <p className="text-gray-600 text-sm">
                      {selectedDepartment.description}
                    </p>
                    <div className="flex items-center gap-1 mt-2 text-sm text-gray-500">
                      <Users size={12} />
                      <span>{selectedDepartment.memberCount} members</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <motion.button
                      className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors"
                      onClick={() => setShowModal(false)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Cancel
                    </motion.button>
                    <motion.button
                      className={`flex-1 ${currentActionData.color} text-white py-2 px-4 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity`}
                      onClick={() => setShowModal(false)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Confirm
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Click ripple indicator near controls when autoplaying */}
      <AnimatePresence>
        {showClickEffect && (
          <motion.div
            className="absolute w-12 h-12 border-4 border-indigo-500 rounded-full pointer-events-none"
            style={{ left: ripplePos.x, top: ripplePos.y }}
            initial={{ opacity: 0, scale: 0.2 }}
            animate={{ opacity: 0.6, scale: 1.4 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          />
        )}
      </AnimatePresence>

      {/* Feature callout */}
      <motion.div
        className="absolute -right-8 top-1/2 transform -translate-y-1/2 bg-white rounded-lg shadow-lg p-3 border border-gray-200 max-w-xs z-10"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: isVisible ? 1 : 0, x: isVisible ? 0 : 20 }}
        transition={{ delay: 1.5 }}
      >
        <div className="flex items-center gap-2 mb-1">
          <Settings size={14} color="indigo" />
          <span className="text-xs font-medium text-gray-700">Flexible Organization</span>
        </div>
        <p className="text-xs text-gray-500">
          Create and manage departments with custom settings and member assignments
        </p>
      </motion.div>
    </div>
  );
};

export default DepartmentChangeAnimation;
