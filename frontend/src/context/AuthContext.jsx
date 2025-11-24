import React, { createContext, useState, useEffect } from 'react';
import { getUserProfile, logout as apiLogout } from '../services/api';

/**
 * Authentication context for managing user state and authentication
 * @type {React.Context}
 */
export const AuthContext = createContext();

/**
 * Authentication provider component that manages user authentication state
 * Handles Google OAuth authentication, token management, and user profile
 * 
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components
 * @returns {React.Component} AuthProvider component
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [currentDepartment, setCurrentDepartment] = useState(null);
  const [currentRole, setCurrentRole] = useState(null);
  const [departmentRoles, setDepartmentRoles] = useState([]);

  // Utility function to get the highest priority role
  const getHighestPriorityRole = (roles) => {
    if (!roles || roles.length === 0) {
      return null;
    }
    
    // Define role priority (higher number = higher priority)
    const rolePriority = {
      'superadmin': 3,
      'admin': 2,
      'user': 1
    };
    
    // Create a copy of the array before sorting to avoid mutating the original
    const sortedRoles = [...roles].sort((a, b) => {
      const priorityA = rolePriority[a.role] || 0;
      const priorityB = rolePriority[b.role] || 0;
      return priorityB - priorityA;
    });
    
    return sortedRoles[0];
  };

  // Function to get saved department from localStorage
  const getSavedDepartment = () => {
    return localStorage.getItem('selectedDepartment');
  };

  // Function to save department to localStorage
  const saveDepartment = (departmentName) => {
    if (departmentName) {
      localStorage.setItem('selectedDepartment', departmentName);
    } else {
      localStorage.removeItem('selectedDepartment');
    }
  };

  // Function to validate if a department is still available for the user
  const isValidDepartment = (departmentName, roles) => {
    if (!departmentName || !roles) return false;
    return roles.some(role => role.department_name === departmentName);
  };

  const logout = async () => {
    try {
      await apiLogout();
    } catch (error) {
      console.error('Logout API call failed:', error);
    } finally {
      localStorage.removeItem('token');
      // Note: We don't remove the selectedDepartment on logout to maintain user preference
      setUser(null);
      setCurrentDepartment(null);
      setCurrentRole(null);
      setDepartmentRoles([]);
      window.location.href = '/';
    }
  };

  const switchDepartment = (departmentName) => {
    // For superadmins, they can switch to any department
    if (user?.is_superadmin) {
      setCurrentDepartment(departmentName);
      setCurrentRole('superadmin');
      saveDepartment(departmentName);
    } else {
      const roleInfo = departmentRoles.find(role => role.department_name === departmentName);
      if (roleInfo) {
        setCurrentDepartment(departmentName);
        setCurrentRole(roleInfo.role);
        saveDepartment(departmentName);
      }
    }
  };

  // Function to clear saved department preference (useful for resetting user preferences)
  const clearSavedDepartment = () => {
    localStorage.removeItem('selectedDepartment');
  };

  const refreshDepartmentData = async () => {
    try {
      const res = await getUserProfile();
      if (res.data) {
        const userData = res.data;
        const roles = userData.department_roles || [];
        setDepartmentRoles(roles);
        
        // Check if current department is still valid
        if (!isValidDepartment(currentDepartment, roles)) {
          // If current department was deleted or is no longer valid, switch to highest priority role
          if (userData.is_superadmin) {
            const firstDepartment = roles.find(r => r.department_name !== null)?.department_name;
            if (firstDepartment) {
              setCurrentDepartment(firstDepartment);
              setCurrentRole('superadmin');
              saveDepartment(firstDepartment);
            } else {
              setCurrentDepartment(null);
              setCurrentRole(null);
              saveDepartment(null);
            }
          } else if (roles.length > 0) {
            const highestPriorityRole = getHighestPriorityRole(roles);
            
            // Ensure we have a valid department name
            if (highestPriorityRole && highestPriorityRole.department_name) {
              setCurrentDepartment(highestPriorityRole.department_name);
              setCurrentRole(highestPriorityRole.role);
              saveDepartment(highestPriorityRole.department_name);
            } else {
              // Fallback: use the first department with a valid name
              const firstValidDepartment = roles.find(r => r.department_name !== null);
              if (firstValidDepartment) {
                setCurrentDepartment(firstValidDepartment.department_name);
                setCurrentRole(firstValidDepartment.role);
                saveDepartment(firstValidDepartment.department_name);
              }
            }
          } else {
            setCurrentDepartment(null);
            setCurrentRole(null);
            saveDepartment(null);
          }
        }
      }
    } catch (error) {
      console.error('Error refreshing department data:', error);
    }
  };

  useEffect(() => {
    const processAuth = (authToken) => {
      localStorage.setItem('token', authToken);
      getUserProfile().then((res) => {
        if (res.data) {
          const userData = res.data;
          setUser(userData);
          
          const roles = userData.department_roles || [];
          setDepartmentRoles(roles);

          // Get saved department preference
          const savedDepartment = getSavedDepartment();
          
          // Check if saved department is still valid for this user
          const isSavedDepartmentValid = isValidDepartment(savedDepartment, roles);

          // Handle superadmin initialization
          if (userData.is_superadmin) {
            if (isSavedDepartmentValid) {
              // Use saved department if it's still valid
              setCurrentDepartment(savedDepartment);
              setCurrentRole('superadmin');
            } else {
              // Use first available department or null
              const firstDepartment = roles.find(r => r.department_name !== null)?.department_name;
              if (firstDepartment) {
                setCurrentDepartment(firstDepartment);
                setCurrentRole('superadmin');
                saveDepartment(firstDepartment);
              }
            }
          } else {
            // Regular user initialization
            if (isSavedDepartmentValid) {
              // Use saved department if it's still valid
              const roleInfo = roles.find(role => role.department_name === savedDepartment);
              setCurrentDepartment(savedDepartment);
              setCurrentRole(roleInfo.role);
            } else if (roles.length > 0) {
              // Use highest priority role
              const highestPriorityRole = getHighestPriorityRole(roles);
              
              // Ensure we have a valid department name
              if (highestPriorityRole && highestPriorityRole.department_name) {
                setCurrentDepartment(highestPriorityRole.department_name);
                setCurrentRole(highestPriorityRole.role);
                saveDepartment(highestPriorityRole.department_name);
              } else {
                // Fallback: use the first department with a valid name
                const firstValidDepartment = roles.find(r => r.department_name !== null);
                if (firstValidDepartment) {
                  setCurrentDepartment(firstValidDepartment.department_name);
                  setCurrentRole(firstValidDepartment.role);
                  saveDepartment(firstValidDepartment.department_name);
                }
              }
            }
          }
        }
      }).catch(() => {
        logout();
      });
    };

    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const status = urlParams.get('status');
    const error = urlParams.get('error');

    if (token) {
      processAuth(token);
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (status === 'pending_approval') {
      alert('Your signup request has been submitted. Please wait for admin approval.');
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (error) {
      let errorMessage = 'Authentication failed';
      switch (error) {
        case 'domain_not_allowed':
          errorMessage = 'Please use a approved email address only';
          break;
        case 'user_info_failed':
          errorMessage = 'Failed to get user information from Google';
          break;
        case 'auth_failed':
          errorMessage = 'Google authentication failed';
          break;
        case 'account_suspended':
          errorMessage = 'Your account has been suspended. Please contact the administrator for assistance.';
          break;
        case 'account_pending':
          errorMessage = 'Your account is pending admin approval. Please wait for approval before logging in.';
          break;
        case 'account_inactive':
          errorMessage = 'Your account is inactive. Please contact the administrator for assistance.';
          break;
        case 'no_department_assigned':
          errorMessage = 'Your account is active but you have not been assigned to any department. Please contact an administrator.';
          break;
      }
      alert(errorMessage);
      window.history.replaceState({}, document.title, window.location.pathname);
    } else {
      const existingToken = localStorage.getItem('token');
      if (existingToken) {
        processAuth(existingToken);
      }
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, logout, departmentRoles, currentDepartment, currentRole, switchDepartment, refreshDepartmentData, clearSavedDepartment }}>
      {children}
    </AuthContext.Provider>
  );
};
