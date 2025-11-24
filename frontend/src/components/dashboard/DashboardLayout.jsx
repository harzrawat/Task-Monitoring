import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import Header from '../layout/Header';
import LoadingSpinner from '../common/LoadingSpinner';

const DashboardLayout = ({ 
  title,
  userInfo,
  tabCounts,
  activeTab,
  onTabChange,
  children,
  loading = false,
  loadingMessage = 'Loading dashboard data...'
}) => {
  const { colors } = useTheme();

  if (loading) {
    return (
      <>
        <Header
          title={title}
          userInfo={userInfo}
          tabCounts={tabCounts}
          activeTab={activeTab}
          onTabChange={onTabChange}
        />
        <div className="pt-40 min-h-screen flex items-center justify-center">
          <LoadingSpinner 
            size="xl" 
            message={loadingMessage}
            showMessage={true}
          />
        </div>
      </>
    );
  }

  return (
    <div className={`min-h-screen ${colors.bg.gradient}`}>
      <Header
        title={title}
        userInfo={userInfo}
        tabCounts={tabCounts}
        activeTab={activeTab}
        onTabChange={onTabChange}
      />

      {/* Main Content */}
      <br />
      <br />
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-6 lg:py-8 pt-48">
        {children}
      </div>
    </div>
  );
};

export default DashboardLayout;
