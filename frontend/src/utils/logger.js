/**
 * Simple frontend logging utility
 * Uses browser console for immediate debugging - no complex backend integration needed
 */

const logger = {
  /**
   * Log an error
   * @param {string} message - Error message
   * @param {Error|Object} error - Error object or additional data
   * @param {Object} context - Additional context data
   */
  error: (message, error = null, context = {}) => {
    console.error('[ERROR]', message, error, context);
  },

  /**
   * Log a warning
   * @param {string} message - Warning message
   * @param {Object} data - Additional data
   * @param {Object} context - Context information
   */
  warn: (message, data = null, context = {}) => {
    console.warn('[WARN]', message, data, context);
  },

  /**
   * Log an info message
   * @param {string} message - Info message
   * @param {Object} data - Additional data
   * @param {Object} context - Context information
   */
  info: (message, data = null, context = {}) => {
    console.info('[INFO]', message, data, context);
  },

  /**
   * Log a debug message
   * @param {string} message - Debug message
   * @param {Object} data - Additional data
   * @param {Object} context - Context information
   */
  debug: (message, data = null, context = {}) => {
    console.debug('[DEBUG]', message, data, context);
  },

  /**
   * Log API errors with structured data
   * @param {string} operation - The operation that failed (e.g., 'updateTask', 'loadTasks')
   * @param {Error} error - The error object
   * @param {Object} context - Additional context (e.g., taskId, userId)
   */
  apiError: (operation, error, context = {}) => {
    const errorMessage = error.response?.data?.msg || 
                        error.response?.data?.error || 
                        error.message || 
                        'Unknown API error';
    
    console.error(`[API ERROR] ${operation}:`, errorMessage, {
      operation,
      statusCode: error.response?.status,
      context,
      fullError: error
    });
  }
};

export default logger;

// Export convenience methods for backwards compatibility
export const logError = (message, error, context) => logger.error(message, error, context);
export const logWarn = (message, data, context) => logger.warn(message, data, context);
export const logInfo = (message, data, context) => logger.info(message, data, context);
export const logDebug = (message, data, context) => logger.debug(message, data, context);
export const logApiError = (operation, error, context) => logger.apiError(operation, error, context);