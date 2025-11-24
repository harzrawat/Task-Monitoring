import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { EXCHANGE_OPTIONS, STATUS_OPTIONS } from '../../constants/exchanges';
import { getUsersForAssignment, getUsersForUserAssignment } from '../../services/api';

const TaskFilters = ({ 
  filters, 
  onFiltersChange, 
  isAdmin = false,
  className = "" 
}) => {
  const { colors } = useTheme();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, [isAdmin]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = isAdmin 
        ? await getUsersForAssignment() 
        : await getUsersForUserAssignment();
      setUsers(response.data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (filterType, value) => {
    onFiltersChange({
      ...filters,
      [filterType]: value
    });
  };

  const clearFilters = () => {
    onFiltersChange({
      exchange: '',
      user: '',
      status: '',
      titleSearch: ''
    });
  };

  const hasActiveFilters = filters.exchange || filters.user || filters.status || filters.titleSearch;

  return (
    <div className={`${colors.bg.card} rounded-lg border ${colors.border.primary} p-4 mb-4 ${className}`}>
      {/* Title Search - Above filters */}
      <div className="mb-4">
        <div className="flex items-center">
          <div className="flex-1">
            <input
              type="text"
              value={filters.titleSearch || ''}
              onChange={(e) => handleFilterChange('titleSearch', e.target.value)}
              placeholder="Search task titles..."
              className={`w-full text-sm border ${colors.border.primary} rounded-md px-3 py-2
                ${colors.bg.primary} ${colors.text.primary}
                focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors`}
            />
          </div>
          {filters.titleSearch && (
            <button
              onClick={() => handleFilterChange('titleSearch', '')}
              className="ml-2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Clear search"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-end">
        {/* Filter Title */}
        <div className="flex-shrink-0">
          <h3 className={`text-sm font-medium ${colors.text.primary} mb-2 lg:mb-0`}>
            Filters:
          </h3>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          {/* Exchange Filter */}
          <div className="flex-1 min-w-0">
            <label className={`block text-xs font-medium ${colors.text.secondary} mb-1`}>
              Exchange
            </label>
            <select
              value={filters.exchange || ''}
              onChange={(e) => handleFilterChange('exchange', e.target.value)}
              className={`w-full text-sm border ${colors.border.primary} rounded-md px-3 py-2 
                ${colors.bg.primary} ${colors.text.primary} 
                focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors`}
            >
              <option value="">All Exchanges</option>
              {EXCHANGE_OPTIONS.map((exchange) => (
                <option key={exchange.value} value={exchange.value}>
                  {exchange.label}
                </option>
              ))}
            </select>
          </div>

          {/* User Filter */}
          <div className="flex-1 min-w-0">
            <label className={`block text-xs font-medium ${colors.text.secondary} mb-1`}>
              User
            </label>
            <select
              value={filters.user || ''}
              onChange={(e) => handleFilterChange('user', e.target.value)}
              disabled={loading}
              className={`w-full text-sm border ${colors.border.primary} rounded-md px-3 py-2 
                ${colors.bg.primary} ${colors.text.primary} 
                focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors`}
            >
              <option value="">All Users</option>
              {users.map((user) => (
                <option key={user.email} value={user.email}>
                  {user.email}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex-1 min-w-0">
            <label className={`block text-xs font-medium ${colors.text.secondary} mb-1`}>
              Status
            </label>
            <select
              value={filters.status || ''}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className={`w-full text-sm border ${colors.border.primary} rounded-md px-3 py-2 
                ${colors.bg.primary} ${colors.text.primary} 
                focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors`}
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Clear Filters Button */}
        <div className="flex-shrink-0">
          <button
            onClick={clearFilters}
            disabled={!hasActiveFilters}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors
              ${hasActiveFilters 
                ? 'bg-gray-500 hover:bg-gray-600 text-white' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed dark:bg-gray-700 dark:text-gray-500'
              }`}
          >
            Clear
          </button>
        </div>
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
          <div className="flex flex-wrap gap-2">
            <span className={`text-xs ${colors.text.secondary}`}>Active filters:</span>
            {filters.exchange && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                Exchange: {filters.exchange}
                <button
                  onClick={() => handleFilterChange('exchange', '')}
                  className="ml-1 text-blue-600 hover:text-blue-800 dark:text-blue-300 dark:hover:text-blue-100"
                >
                  ×
                </button>
              </span>
            )}
            {filters.user && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                User: {users.find(u => u.email === filters.user)?.display_name || filters.user}
                <button
                  onClick={() => handleFilterChange('user', '')}
                  className="ml-1 text-green-600 hover:text-green-800 dark:text-green-300 dark:hover:text-green-100"
                >
                  ×
                </button>
              </span>
            )}
            {filters.status && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                Status: {STATUS_OPTIONS.find(s => s.value === filters.status)?.label || filters.status}
                <button
                  onClick={() => handleFilterChange('status', '')}
                  className="ml-1 text-purple-600 hover:text-purple-800 dark:text-purple-300 dark:hover:text-purple-100"
                >
                  ×
                </button>
              </span>
            )}
            {filters.titleSearch && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                Search: {filters.titleSearch}
                <button
                  onClick={() => handleFilterChange('titleSearch', '')}
                  className="ml-1 text-amber-600 hover:text-amber-800 dark:text-amber-300 dark:hover:text-amber-100"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskFilters;
