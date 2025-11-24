/**
 * Utility functions for filtering tasks
 */

/**
 * Filter tasks based on the provided filters
 * @param {Array} tasks - Array of task objects
 * @param {Object} filters - Filter object with exchange, user, status, and optional date range
 * @returns {Array} Filtered tasks array
 */
export const filterTasks = (tasks, filters) => {
  if (!tasks || !Array.isArray(tasks)) {
    return [];
  }

  return tasks.filter(task => {
    // Title search filter
    if (filters.titleSearch && task.title) {
      if (!task.title.toLowerCase().includes(filters.titleSearch.toLowerCase())) {
        return false;
      }
    }

    // Exchange filter
    if (filters.exchange && task.exchange !== filters.exchange) {
      return false;
    }

    // User filter - handle both regular tasks and temporary tasks
    if (filters.user) {
      // For regular tasks: check if user is in assigned_to array
      if (Array.isArray(task.assigned_to)) {
        if (!task.assigned_to.includes(filters.user)) {
          return false;
        }
      }
      // For temporary tasks: check assigned_to (string) or assigned_by (string)
      else if (typeof task.assigned_to === 'string') {
        // Check both assigned_to and assigned_by for temporary tasks
        if (task.assigned_to !== filters.user && task.assigned_by !== filters.user) {
          return false;
        }
      }
    }

    // Status filter
    if (filters.status && task.status !== filters.status) {
      return false;
    }

    // Date range filter - for historical tasks
    if (filters.startDate || filters.endDate) {
      const taskDate = task.date || task.created_at || task.updated_at;
      if (taskDate) {
        const taskDateObj = new Date(taskDate);
        
        // Start date filter
        if (filters.startDate) {
          const startDate = new Date(filters.startDate);
          startDate.setHours(0, 0, 0, 0); // Start of day
          if (taskDateObj < startDate) {
            return false;
          }
        }
        
        // End date filter
        if (filters.endDate) {
          const endDate = new Date(filters.endDate);
          endDate.setHours(23, 59, 59, 999); // End of day
          if (taskDateObj > endDate) {
            return false;
          }
        }
      } else if (filters.startDate || filters.endDate) {
        // If date filters are applied but task has no date, exclude it
        return false;
      }
    }

    return true;
  });
};

/**
 * Get count of tasks for each filter option
 * @param {Array} tasks - Array of task objects
 * @returns {Object} Object with counts for each filter type
 */
export const getFilterCounts = (tasks) => {
  if (!tasks || !Array.isArray(tasks)) {
    return {
      exchanges: {},
      users: {},
      statuses: {}
    };
  }

  const counts = {
    exchanges: {},
    users: {},
    statuses: {}
  };

  tasks.forEach(task => {
    // Count exchanges
    if (task.exchange) {
      counts.exchanges[task.exchange] = (counts.exchanges[task.exchange] || 0) + 1;
    }

    // Count users - handle both regular tasks and temporary tasks
    if (task.assigned_to) {
      if (Array.isArray(task.assigned_to)) {
        // Regular tasks: assigned_to is an array
        task.assigned_to.forEach(userId => {
          counts.users[userId] = (counts.users[userId] || 0) + 1;
        });
      } else if (typeof task.assigned_to === 'string') {
        // Temporary tasks: assigned_to is a string
        counts.users[task.assigned_to] = (counts.users[task.assigned_to] || 0) + 1;

        // Also count assigned_by for temporary tasks
        if (task.assigned_by) {
          counts.users[task.assigned_by] = (counts.users[task.assigned_by] || 0) + 1;
        }
      }
    }

    // Count statuses
    if (task.status) {
      counts.statuses[task.status] = (counts.statuses[task.status] || 0) + 1;
    }
  });

  return counts;
};

/**
 * Check if any filters are active
 * @param {Object} filters - Filter object
 * @returns {boolean} True if any filter is active
 */
export const hasActiveFilters = (filters) => {
  return !!(filters.exchange || filters.user || filters.status || filters.titleSearch);
};

/**
 * Reset all filters to empty state
 * @param {boolean} includeDateFilters - Whether to include date filter fields
 * @returns {Object} Empty filter object
 */
export const getEmptyFilters = (includeDateFilters = false) => {
  const filters = {
    exchange: '',
    user: '',
    status: '',
    titleSearch: ''
  };

  if (includeDateFilters) {
    filters.startDate = '';
    filters.endDate = '';
  }

  return filters;
};
