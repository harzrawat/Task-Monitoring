import React, { useState, useRef, useEffect, useContext } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { AuthContext } from '../../context/AuthContext';

const DepartmentSelect = ({
  className = "",
  placeholder = "Select Department",
  size = "md" // sm, md, lg
}) => {
  const { colors } = useTheme();
  const { departmentRoles, currentDepartment, switchDepartment } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const departments = departmentRoles
    .filter(role => role.department_name !== null) // Exclude global superadmin record
    .map(role => role.department_name);
  const value = currentDepartment;
  
  // Only disable if there's exactly 1 department or no departments
  // Allow switching even if user has same role in multiple departments
  const disabled = departments.length <= 1;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggle = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
    }
  };

  const handleSelect = (department) => {
    switchDepartment(department);
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  // Size variants
  const sizeClasses = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-3 text-base',
    lg: 'px-5 py-4 text-lg'
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const selectedDepartment = value;

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Main Select Button */}
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={`Department selector. Current selection: ${selectedDepartment || 'None selected'}`}
        className={`
          w-full text-left relative border-1
          ${sizeClasses[size]}
          ${colors.bg.card} ${colors.text.primary} ${colors.border.primary}
          rounded-xl
          transition-all duration-100 ease-in-out
          ${disabled 
            ? 'opacity-50 cursor-not-allowed' 
            : `hover:border-purple-400 cursor-pointer`
          }
          backdrop-blur-sm
        `}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            
            <div className="min-w-0 flex-1">
              <span className={`block truncate font-medium ${
                selectedDepartment ? colors.text.primary : colors.text.muted
              }`}>
                {selectedDepartment || placeholder}
              </span>
            </div>
          </div>
          
          {/* Dropdown Arrow */}
          <div className={`flex-shrink-0 ml-2 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}>
            <svg className={`${iconSizes[size]} ${colors.text.secondary}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div 
          role="listbox"
          aria-label="Department options"
          className={`
            absolute z-50 w-full mt-2
            ${colors.bg.card} ${colors.border.primary}
            border-1 rounded-md shadow-md
            animate-fade-in
          `}
        >
          {/* Department Options */}
          <div className="max-h-60 overflow-y-auto py-2">
            {departments.length === 0 ? (
              <div className={`px-4 py-3 text-sm ${colors.text.muted} text-center`}>
                <div className="mb-2">No departments available</div>
                <div className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                  Ask Admins to assign you a department
                </div>
              </div>
            ) : (
              departments.map((department, index) => (
                <button
                  key={department}
                  type="button"
                  onClick={() => handleSelect(department)}
                  className={`
                    w-full text-left px-4 py-3 text-sm
                    transition-all duration-150 ease-in-out
                    flex items-center space-x-3 rounded-md
                    ${department === value 
                      ? 'bg-gradient-to-r from-purple-200 to-purple-300 dark:from-purple-900/30 dark:to-purple-800/30 text-purple-700 dark:text-purple-300 border-r-4 border-purple-500' 
                      : `${colors.text.primary} hover:${colors.bg.tertiary}`
                    }
                  `}
                >
                  <div className={`
                    flex-shrink-0 w-2 h-2 rounded-full
                    ${department === value 
                      ? 'bg-purple-500' 
                      : 'bg-gray-300 dark:bg-gray-600'
                    }
                  `} />
                  <span className="font-medium truncate">{department}</span>
                  {department === value && (
                    <svg className="flex-shrink-0 w-4 h-4 text-purple-500 ml-auto" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DepartmentSelect;
