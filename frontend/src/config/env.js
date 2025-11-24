// Frontend environment configuration
const config = {
  // API Base URL - must be set in environment variables
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL,

  // Frontend URL - for redirects and callbacks
  FRONTEND_URL: import.meta.env.VITE_FRONTEND_URL,

  // Environment
  NODE_ENV: import.meta.env.NODE_ENV,

  // Development mode check
  isDevelopment: import.meta.env.NODE_ENV === 'development',
  isProduction: import.meta.env.NODE_ENV === 'production',
};

// Validate required environment variables
const validateConfig = () => {
  const requiredVars = [
    { name: 'VITE_API_BASE_URL', value: config.API_BASE_URL },
    { name: 'VITE_FRONTEND_URL', value: config.FRONTEND_URL },
  ];

  const missingVars = requiredVars.filter(({ value }) => !value);

  if (missingVars.length > 0) {
    const missing = missingVars.map(({ name }) => name).join(', ');
    throw new Error(`Missing required environment variables: ${missing}`);
  }
};

// Validate on import
validateConfig();

export default config;
