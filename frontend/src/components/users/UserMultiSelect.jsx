import React, { useState, useEffect, useRef } from 'react';
import { getUsersForAssignment } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';

const UserMultiSelect = ({ selectedUsers, onSelectionChange, department, placeholder = "Select users...", clearOnDepartmentChange = true }) => {
  const [users, setUsers] = useState([]);
  const { colors } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    fetchUsers();
    if (clearOnDepartmentChange) {
      onSelectionChange([]); 
    }
  }, [department]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const fetchUsers = async () => {
    if (!department) {
      setUsers([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const response = await getUsersForAssignment(department);
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUserToggle = (userEmail) => {
    const newSelection = selectedUsers.includes(userEmail)
      ? selectedUsers.filter(email => email !== userEmail)
      : [...selectedUsers, userEmail];

    onSelectionChange(newSelection);
  };

  const handleRemoveUser = (userEmail) => {
    const newSelection = selectedUsers.filter(email => email !== userEmail);
    onSelectionChange(newSelection);
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getSelectedUserNames = () => {
    return selectedUsers.map(userEmail => {
      const user = users.find(u => u.email === userEmail);
      return user ? user.display_name : userEmail;
    });
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <label className={`block text-sm font-medium mb-1 ${colors.text.primary}`}>Assigned To (Users) *</label>
      
      {/* Selected users display */}
      <div className="w-full border rounded px-3 py-2 min-h-[42px] bg-white cursor-pointer" 
           onClick={() => setIsOpen(!isOpen)}>
        {selectedUsers.length === 0 ? (
          <span className="text-gray-400">{placeholder}</span>
        ) : (
          <div className="flex flex-wrap gap-1">
            {selectedUsers.map(userEmail => {
              const user = users.find(u => u.email === userEmail);
              const displayName = user ? user.name : userEmail;
              return (
                <span
                  key={userEmail}
                  className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                >
                  {displayName}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveUser(userEmail);
                    }}
                    className="ml-1 text-blue-600 hover:text-blue-800"
                  >
                    ×
                  </button>
                </span>
              );
            })}
          </div>
        )}
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          <svg className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} 
               fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-hidden">
          {/* Search input */}
          <div className="p-2 border-b">
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          {/* User list */}
          <div className="max-h-48 overflow-y-auto">
            {loading ? (
              <div className="p-3 text-center text-gray-500">Loading users...</div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-3 text-center text-gray-500">No users found</div>
            ) : (
              filteredUsers.map(user => (
                <div
                  key={user.email}
                  className={`p-2 hover:bg-gray-100 cursor-pointer flex items-center justify-between ${
                    selectedUsers.includes(user.email) ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => handleUserToggle(user.email)}
                >
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(user.email)}
                      onChange={() => {}} // Handled by parent onClick
                      className="mr-2"
                    />
                    <div>
                      <div className="text-sm font-medium">{user.name}</div>
                      <div className="text-xs text-gray-500">{user.email}</div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <p className="text-xs text-gray-500 mt-1">
        Select users to assign this task to
      </p>
    </div>
  );
};

export default UserMultiSelect;
