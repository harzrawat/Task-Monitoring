import React, { createContext, useContext, useState, useEffect } from 'react';

/**
 * Context for managing theme state and colors across the application
 * @type {React.Context}
 */
const ThemeContext = createContext();

/**
 * Custom hook to access theme context
 * @returns {Object} Theme context value containing isDarkMode, toggleTheme, and colors
 * @throws {Error} If used outside of ThemeProvider
 */

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

/**
 * Theme provider component that manages dark/light mode and provides color schemes
 * Persists theme preference in localStorage and syncs with system preferences
 * 
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components
 * @returns {React.Component} ThemeProvider component
 */

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      return savedTheme === 'dark';
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');

    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  const theme = {
    isDarkMode,
    toggleTheme,
    colors: {
      // Background colors
      bg: {
        primary: isDarkMode ? 'bg-gray-900' : 'bg-white',
        secondary: isDarkMode ? 'bg-gray-800' : 'bg-gray-50',
        tertiary: isDarkMode ? 'bg-gray-700' : 'bg-gray-100',
        card: isDarkMode ? 'bg-gray-800' : 'bg-white',
        modal: isDarkMode ? 'bg-gray-800' : 'bg-white',
        gradient: isDarkMode
          ? 'bg-gradient-to-br from-gray-900 to-gray-800'
          : 'bg-gradient-to-br from-slate-50 to-blue-50',
        header: isDarkMode
          ? 'bg-gradient-to-r from-gray-900 to-gray-800'
          : 'bg-gradient-to-r from-slate-900 to-slate-800',
        tableHeader: isDarkMode
          ? 'bg-gradient-to-r from-gray-700 to-gray-600'
          : 'bg-gradient-to-r from-slate-50 to-slate-100',
        tableRow: isDarkMode ? 'bg-gray-800' : 'bg-white',
        tableRowHover: isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50',
        tableRowAlt: isDarkMode ? 'bg-gray-750' : 'bg-gray-25'
      },
      // Text colors
      text: {
        primary: isDarkMode ? 'text-gray-50' : 'text-slate-800',
        secondary: isDarkMode ? 'text-gray-200' : 'text-slate-600',
        tertiary: isDarkMode ? 'text-gray-300' : 'text-slate-500',
        muted: isDarkMode ? 'text-gray-400' : 'text-gray-500',
        inverse: isDarkMode ? 'text-gray-900' : 'text-white',
        tableText: isDarkMode ? 'text-gray-100' : 'text-gray-900'
      },
      // Border colors
      border: {
        primary: isDarkMode ? 'border-gray-600' : 'border-slate-200',
        secondary: isDarkMode ? 'border-gray-500' : 'border-gray-200',
        light: isDarkMode ? 'border-gray-700' : 'border-gray-100',
        table: isDarkMode ? 'border-gray-600' : 'border-gray-200'
      },
      // Interactive elements
      interactive: {
        hover: isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50',
        focus: 'focus:ring-2 focus:ring-purple-500 focus:border-transparent',
        disabled: isDarkMode ? 'bg-gray-700 text-gray-500' : 'bg-gray-300 text-gray-500'
      },
      // Status colors (remain consistent across themes)
      status: {
        success: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
        error: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
        warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
        info: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
      }
    }
  };

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContext;
