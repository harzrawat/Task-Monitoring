import React from 'react';
import { motion } from 'framer-motion';

const AnimatedLogo = () => {
  return (
    <motion.div
      className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 p-1 shadow-lg"
      initial={{ scale: 0, rotate: -180 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ 
        duration: 0.8, 
        type: "spring", 
        stiffness: 200,
        damping: 15
      }}
    >
      <motion.div
        className="w-full h-full bg-white rounded-xl flex items-center justify-center"
        whileHover={{ scale: 1.05 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        <motion.img
          src="/logo_black.svg"
          alt="Logo"
          className="w-12 h-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        />
      </motion.div>
      
      {/* Glow effect */}
      {/* <motion.div
        className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 blur-lg opacity-30"
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.3, 0.5, 0.3]
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      /> */}
    </motion.div>
  );
};

export default AnimatedLogo;
