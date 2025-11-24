import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Shield, Mail, MoreVertical, UserCheck, UserX, Trash2 } from 'lucide-react';

const UserManagementAnimation = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [currentAction, setCurrentAction] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [autoPlay, setAutoPlay] = useState(true);
  const [showClickEffect, setShowClickEffect] = useState(false);
  const [ripplePos, setRipplePos] = useState({ x: -1000, y: -1000 });
  const containerRef = useRef(null);
  const firstSuspendBtnRef = useRef(null);

  const users = [
    {
      id: 1,
      name: 'Harsh Rawat',
      email: 'harzrawat@gmail.com',
      role: 'user',
      status: 'active'
    },
    {
      id: 2,
      name: 'Sanjay VP',
      email: 'sanjay.vp@mathisys-india.com',
      role: 'user',
      status: 'active'
    }
  ];

  const actions = [
    {
      id: 1,
      type: 'role',
      title: 'Role Management',
      description: 'Change user roles between User and Admin',
      icon: Shield,
      color: 'bg-blue-500'
    },
    {
      id: 2,
      type: 'suspend',
      title: 'User Suspension',
      description: 'Temporarily suspend user access',
      icon: UserX,
      color: 'bg-yellow-500'
    },
    {
      id: 3,
      type: 'delete',
      title: 'User Deletion',
      description: 'Permanently remove user from system',
      icon: Trash2,
      color: 'bg-red-500'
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
        for (let i = 0; i < actions.length; i++) {
          if (cancelled) break;
          setCurrentAction(i);
          // simulate click on Suspend/Delete for first user
          setTimeout(() => {
            // position ripple near first row's Suspend button if available
            try {
              const containerRect = containerRef.current?.getBoundingClientRect();
              const btnRect = firstSuspendBtnRef.current?.getBoundingClientRect();
              if (containerRect && btnRect) {
                setRipplePos({
                  x: btnRect.left - containerRect.left + btnRect.width / 2 - 6,
                  y: btnRect.top - containerRect.top + btnRect.height / 2 - 6,
                });
              } else {
                setRipplePos({ x: 0, y: 0 });
              }
            } catch (_) {
              setRipplePos({ x: 0, y: 0 });
            }
            setShowClickEffect(true);
            setTimeout(() => setShowClickEffect(false), 300);
            setSelectedUser(users[0]);
            setShowModal(true);
          }, 700);

          // keep modal visible briefly, then close
          await new Promise(r => setTimeout(r, 1700));
          if (cancelled) break;
          setShowModal(false);
          await new Promise(r => setTimeout(r, 600));
        }
      }
    };

    runSequence();

    return () => { cancelled = true; };
  }, [isVisible]);

  const currentActionData = actions[currentAction];
  const IconComponent = currentActionData?.icon;

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-800';
      case 'user': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status) => {
    return status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  return (
    <div className="relative w-full">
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
        <div className="bg-gradient-to-r from-purple-500 to-pink-600 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div
                className="bg-white/20 rounded-lg p-2"
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              >
                <Users size={20} color="white" />
              </motion.div>
              <div>
                <h3 className="text-white font-semibold text-xl">User Management</h3>
                <p className="text-white/80 text-sm">Manage all users</p>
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
                      <IconComponent size={12} color="white" />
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

        {/* Table */}
        <div className="p-6" ref={containerRef}>
          {/* Table Header */}
          <div className="bg-gray-50 rounded-t-lg border border-gray-200">
            <div className="grid grid-cols-5 gap-4 px-6 py-3">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">User</div>
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">Email</div>
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">Role</div>
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">Status</div>
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</div>
            </div>
          </div>

          {/* Table Body */}
          <div className="border border-gray-200 rounded-b-lg overflow-hidden">
            {users.map((user, index) => (
              <motion.div
                key={user.id}
                className={`grid grid-cols-5 gap-4 px-6 py-4 border-b border-gray-200 last:border-b-0 hover:bg-gray-50 transition-colors ${
                  index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                }`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: isVisible ? 1 : 0, x: isVisible ? 0 : -20 }}
                transition={{ delay: index * 0.1 + 0.3 }}
              >
                {/* User Name */}
                <div className="flex items-center">
                  <div className="text-sm font-medium text-gray-900">{user.name}</div>
                </div>

                {/* Email */}
                <div className="flex items-center">
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Mail size={12} />
                    <span>{user.email}</span>
                  </div>
                </div>

                {/* Role Dropdown */}
                <div className="flex items-center">
                  <motion.select
                    className="text-xs border rounded px-2 py-1 bg-white border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    whileHover={{ scale: 1.02 }}
                    whileFocus={{ scale: 1.02 }}
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                    <option value="none">Remove from dept</option>
                  </motion.select>
                </div>

                {/* Status */}
                <div className="flex items-center">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(user.status)}`}>
                    {user.status}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <motion.button
                    className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-yellow-600 hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    ref={index === 0 ? firstSuspendBtnRef : undefined}
                    onClick={() => {
                      setSelectedUser(user);
                      setShowModal(true);
                    }}
                  >
                    Suspend
                  </motion.button>
                  <motion.button
                    className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setSelectedUser(user);
                      setShowModal(true);
                    }}
                  >
                    Delete
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Action Modal */}
        <AnimatePresence>
          {showModal && selectedUser && (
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
                  
                  <div className="bg-gray-50 rounded-lg p-3 mb-4">
                    <p className="text-sm text-gray-700">
                      <strong>User:</strong> {selectedUser.name}
                    </p>
                    <p className="text-sm text-gray-700">
                      <strong>Email:</strong> {selectedUser.email}
                    </p>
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

      {/* Feature callout */}
      <motion.div
        className="absolute -right-8 top-1/2 transform -translate-y-1/2 bg-white rounded-lg shadow-lg p-3 border border-gray-200 max-w-xs z-10"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: isVisible ? 1 : 0, x: isVisible ? 0 : 20 }}
        transition={{ delay: 1.5 }}
      >
        <div className="flex items-center gap-2 mb-1">
          <Shield size={14} color="purple" />
          <span className="text-xs font-medium text-gray-700">Role Management</span>
        </div>
        <p className="text-xs text-gray-500">
          Easily assign roles and manage user permissions across departments
        </p>
      </motion.div>

      {/* Click ripple indicator near actions when autoplaying */}
      <AnimatePresence>
        {showClickEffect && (
          <motion.div
            className="absolute w-12 h-12 border-4 border-purple-500 rounded-full pointer-events-none"
            style={{ left: ripplePos.x, top: ripplePos.y }}
            initial={{ opacity: 0, scale: 0.2 }}
            animate={{ opacity: 0.6, scale: 1.4 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserManagementAnimation;
