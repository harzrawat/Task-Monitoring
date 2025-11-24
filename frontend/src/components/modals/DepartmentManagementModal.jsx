import { useState, useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { createDepartmentAndAssignUsers, getAllUsersForManagement } from '../../services/api';
import Modal from '../common/Modal';

const DepartmentManagementModal = ({ isOpen, onClose, onDepartmentCreated, refreshDepartmentData }) => {
  const { colors } = useTheme();
  const [departmentName, setDepartmentName] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    const fetchUsers = async () => {
      if (isOpen) {
        try {
          // We don't set loading to true here to avoid flashing on the main button
          const response = await getAllUsersForManagement();
          const formattedUsers = response.data.map(u => ({
            email: u.email,
            name: u.name,
            display_name: `${u.name} (${u.flag})`,
          }));
          setAllUsers(formattedUsers);
        } catch (error) {
          console.error("Failed to fetch users", error);
          alert("Could not load users for assignment.");
        }
      }
    };
    fetchUsers();
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleCreateDepartment = async () => {
    if (!departmentName.trim()) {
      alert('Please enter a department name.');
      return;
    }
    setLoading(true);
    try {
      const response = await createDepartmentAndAssignUsers(departmentName.trim(), selectedUsers);
      if (response.data.success) {
        alert(response.data.message || 'Department created and users assigned successfully!');
        if (onDepartmentCreated) {
          onDepartmentCreated();
        }
        if (refreshDepartmentData) {
          refreshDepartmentData();
        }
        handleClose();
        // Refresh the page to ensure all data is updated
        window.location.reload();
      } else {
        alert(response.data.error || 'Failed to create department.');
      }
    } catch (error) {
      console.error('Error creating department:', error);
      const errorMessage = error.response?.data?.error || 'An unexpected error occurred.';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setDepartmentName('');
    setSelectedUsers([]);
    setSearchTerm('');
    setIsDropdownOpen(false);
    setLoading(false);
    onClose();
  };

  const handleUserToggle = (userEmail) => {
    const newSelection = selectedUsers.includes(userEmail)
      ? selectedUsers.filter(email => email !== userEmail)
      : [...selectedUsers, userEmail];
    setSelectedUsers(newSelection);
  };

  const handleRemoveUser = (userEmail) => {
    const newSelection = selectedUsers.filter(email => email !== userEmail);
    setSelectedUsers(newSelection);
  };

  const filteredUsers = allUsers.filter(user =>
    (user.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (user.email?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create New Department">
      <div className="space-y-4">
        <div>
          <label htmlFor="departmentName" className={`block text-sm font-medium mb-1 ${colors.text.primary}`}>
            Department Name *
          </label>
          <input
            id="departmentName"
            type="text"
            value={departmentName}
            onChange={(e) => setDepartmentName(e.target.value)}
            placeholder="Enter new department name"
            className="w-full p-3 border rounded-lg bg-white text-black"
          />
        </div>

        {/* User Multi-Select implementation */}
        <div className="relative" ref={dropdownRef}>
          <label className={`block text-sm font-medium mb-1 ${colors.text.primary}`}>Assign Users</label>
          <div className="w-full border rounded px-3 py-2 min-h-[42px] bg-white cursor-pointer" onClick={() => setIsDropdownOpen(!isDropdownOpen)}>
            {selectedUsers.length === 0 ? (
              <span className="text-gray-400">Select users...</span>
            ) : (
              <div className="flex flex-wrap gap-1">
                {selectedUsers.map(userEmail => {
                  const user = allUsers.find(u => u.email === userEmail);
                  return (
                    <span key={userEmail} className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      {user ? user.name : userEmail}
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); handleRemoveUser(userEmail); }}
                        className="ml-1 text-blue-600 hover:text-blue-800"
                      >
                        ×
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
          {isDropdownOpen && (
            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
              <div className="p-2 border-b">
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-2 py-1 text-sm border rounded"
                />
              </div>
              {allUsers.length === 0 ? (
                <div className="p-2 text-center text-sm text-gray-500">Loading users...</div>
              ) : (
                filteredUsers.map(user => (
                  <div
                    key={user.email}
                    className={`p-2 hover:bg-gray-100 cursor-pointer flex items-center ${selectedUsers.includes(user.email) ? 'bg-blue-50' : ''}`}
                    onClick={() => handleUserToggle(user.email)}
                  >
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(user.email)}
                      readOnly
                      className="mr-2"
                    />
                    <div>
                      <div className="text-sm font-medium">{user.name}</div>
                      <div className="text-xs text-gray-500">{user.email}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <button
          onClick={handleCreateDepartment}
          disabled={loading || !departmentName.trim()}
          className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
            loading || !departmentName.trim()
              ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {loading ? 'Creating...' : 'Create Department & Assign Users'}
        </button>
      </div>
    </Modal>
  );
};

export default DepartmentManagementModal;
