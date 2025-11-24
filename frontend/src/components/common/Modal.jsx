import React from 'react';
import { useTheme } from '../../context/ThemeContext';

/**
 * Reusable Modal component with theme support
 * @param {Object} props - Component props
 * @param {boolean} props.isOpen - Whether the modal is open
 * @param {Function} props.onClose - Function to call when modal should close
 * @param {string} props.title - Modal title text
 * @param {React.ReactNode} props.children - Modal content
 * @param {string} [props.maxWidth='max-w-md'] - Maximum width CSS class
 * @param {boolean} [props.showCloseButton=true] - Whether to show the close button
 * @returns {React.Component|null} Modal component or null if not open
 */
const Modal = ({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  maxWidth = 'max-w-md',
  showCloseButton = true 
}) => {
  const { colors } = useTheme();

  if (!isOpen) return null;

  return (
    <div className="fixed top-[100px] left-0 right-0 bottom-0 bg-white/10 backdrop-blur-3xl flex items-center justify-center z-50 p-4">
      <div className={`${colors.bg.modal} rounded-xl shadow-2xl ${maxWidth} w-full max-h-[80vh] overflow-visible border border-white/20`}>
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-xl font-bold ${colors.text.primary}`}>
              {title}
            </h2>
            {showCloseButton && (
              <button
                onClick={onClose}
                className={`${colors.text.tertiary} hover:${colors.text.secondary} transition-colors`}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          
          {/* Content */}
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
