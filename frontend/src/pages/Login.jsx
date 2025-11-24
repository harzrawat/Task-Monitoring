import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet';
import {
  AnimatedLogo,
  BackgroundAnimation,
  GoogleOAuthButton,
  InteractivePreview,
  LoadingAnimation,
  SuccessAnimation,
} from '../components/login';

const Login = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleAuthSuccess = () => {
    setIsLoading(true);
    
    setTimeout(() => {
      setIsLoading(false);
      setShowSuccess(true);
    }, 2000);
  };

  const handleSuccessComplete = () => {
    setShowSuccess(false);
    // In a real app, this would redirect to the dashboard
    console.log('Redirecting to dashboard...');
  };

  return (
    <>
      <Helmet>
        <title>Task Management System - Experience Before You Enter</title>
        <meta name="description" content="See exactly what you'll accomplish with interactive previews while you authenticate securely with Google OAuth." />
        <meta name="keywords" content="login, dashboard, preview, authentication, google oauth, task management" />
      </Helmet>
      <div className="min-h-screen relative overflow-hidden">
        <BackgroundAnimation />
        
        {/* Professional Header */}
        <motion.header
          className="relative z-20 bg-white/10 backdrop-blur-md border-b border-white/20"
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              {/* Logo on Left */}
              <motion.div
                className="flex items-center gap-3"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
              >
                <div className="w-20 h-20 rounded-xl bg-gradient-to-br p-1 shadow-lg">
                  <img 
                    src="/logo_black.svg" 
                    alt="Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-800">Task Management</h1>
                  <p className="text-sm text-gray-600"> Dashboard</p>
                </div>
              </motion.div>
              
              {/* Login Button on Right */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
              >
                <GoogleOAuthButton onAuthSuccess={handleAuthSuccess} />
              </motion.div>
            </div>
          </div>
        </motion.header>
        
        {/* Full Screen Interactive Preview */}
        <div className="relative z-10 min-h-[calc(100vh-80px)] flex items-start justify-center px-6 py-8">
          <div className="w-full max-w-7xl mx-auto min-h-full">
            <motion.div
              className="min-h-full flex items-start justify-center pt-8"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: "easeOut", delay: 0.4 }}
            >
              <InteractivePreview />
            </motion.div>
          </div>
        </div>

        {/* Loading and Success Animations */}
        <AnimatePresence>
          <LoadingAnimation isVisible={isLoading} />
          <SuccessAnimation 
            isVisible={showSuccess} 
            onComplete={handleSuccessComplete}
          />
        </AnimatePresence>
      </div>
    </>
  );
};

export default Login;