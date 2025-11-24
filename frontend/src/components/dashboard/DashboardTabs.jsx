import React from 'react';
import { useTheme } from '../../context/ThemeContext';

const DashboardTabs = ({ children }) => {
  const { colors } = useTheme();

  return (
    <div className={`rounded-xl shadow-lg border mb-8 ${colors.bg.card} ${colors.border.primary}`}>
      <div className="p-3 sm:p-6">
        {children}
      </div>
    </div>
  );
};

export default DashboardTabs;
