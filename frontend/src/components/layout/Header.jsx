import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotifications } from '../../context/NotificationContext';
import MarkUnavailableModal from '../modals/MarkUnavailableModal';
import DepartmentSelect from '../common/DepartmentSelect';


const Header = ({ userInfo, tabCounts = {}, activeTab, onTabChange }) => {
  const { logout, currentRole, currentDepartment, departmentRoles } = useContext(AuthContext);
  const { isDarkMode, toggleTheme, colors } = useTheme();
  const { unreadCount } = useNotifications();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [hoverTarget, setHoverTarget] = useState('');
  const [hoveredTab, setHoveredTab] = useState(null);

  const [isMarkUnavailableOpen, setIsMarkUnavailableOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Function to calculate tab styles based on index and hover state
  const getTabStyle = (index, tabId, totalTabs) => {
    const navItems = getNavItems();
    const activeIndex = navItems.findIndex(item => item.key === activeTab);
    const distanceFromActive = Math.abs(index - activeIndex);
    
    // Dynamic spacing based on screen width - reduced for overlap effect
    const baseSpacing = windowWidth >= 1280 ? 140 : windowWidth >= 1024 ? 130 : 120;
    const hoverSpacing = windowWidth >= 1280 ? 15 : windowWidth >= 1024 ? 12 : 10;
    
    let zIndex = 50 - distanceFromActive;
    // Base position with overlapping spacing
    let translateX = index * baseSpacing;
    let translateY = 0;
    let scale = 1;
    
    if (hoveredTab) {
      if (hoveredTab === tabId) {
        zIndex = 100;
        translateY = -8;
        scale = 1.05;
      } else {
        const hoveredIndex = navItems.findIndex(item => item.key === hoveredTab);
        const distanceFromHovered = Math.abs(index - hoveredIndex);

        translateX = index < hoveredIndex 
          ? index * baseSpacing - (distanceFromHovered * hoverSpacing) // Move left tabs further left
          : index * baseSpacing + (distanceFromHovered * hoverSpacing); // Move right tabs further right
        zIndex = 100 - distanceFromHovered;

        translateY = distanceFromHovered * 1;

        scale = 0.99;
      }
    } else if (activeTab === tabId) {
      zIndex = 100;
      translateY = -4;
      scale = 1.03;
    }
    
    // Add subtle rotation for card effect
    let rotate = 0;
    if (hoveredTab && hoveredTab !== tabId) {
      const hoveredIndex = navItems.findIndex(item => item.key === hoveredTab);
      const distanceFromHovered = Math.abs(index - hoveredIndex);
      rotate = (index < hoveredIndex ? -1 : 1) * (distanceFromHovered * 0.2);
    }
    
    return {
      transform: `translateX(${translateX}px) translateY(${translateY}px) scale(${scale}) rotate(${rotate}deg)`,
      zIndex,
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
    };
  };

  // Handle tab click
  const handleTabClick = (tabKey) => {
    if (onTabChange) {
      onTabChange(tabKey);
    }
  };

  // Helper function to truncate long labels for better display
  const truncateLabel = (label, maxLength = 15) => {
    return label.length > maxLength ? label.substring(0, maxLength) + '...' : label;
  };

  // Navigation items based on user role
  const getNavItems = () => {
    const isAdmin = currentRole === 'admin' || currentRole === 'superadmin';

    if (isAdmin) {
      return [
        {
          label: 'All Tasks',
          key: 'tasks',
          count: tabCounts.tasks || 0
        },
        {
          label: 'Create Task',
          key: 'create'
        },
        {
          label: 'Temporary Tasks',
          key: 'temporary',
          count: tabCounts.temporary || 0
        },
        {
          label: 'History',
          key: 'historical',
          count: tabCounts.historical || 0
        },
        {
          label: 'User Management',
          key: 'users',
          count: tabCounts.users || 0
        }
      ];
    } else {
      return [
        {
          label: 'Your Tasks',
          icon: '📋',
          key: 'your-tasks',
          count: tabCounts.yourTasks || 0
        },
        {
          label: 'Assigned by You',
          icon: '📤',
          key: 'assigned-by-you',
          count: tabCounts.assignedByYou || 0
        },
        {
          label: 'Assigned to You',
          icon: '📥',
          key: 'assigned-to-you',
          count: tabCounts.assignedToYou || 0
        },
      ];
    }
  };

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleHover = (target) => {
    setIsHovering(true);
    setHoverTarget(target);
  };

  const handleLeave = () => {
    setIsHovering(false);
    setHoverTarget('');
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  return (
    <div>
      {/* Header */}
      <header 
        className={`pt-2.5 fixed top-0 left-0 right-0 z-100 transition-all duration-500 ease-in-out ${
          scrollY > 50
            ? isDarkMode
              ? 'bg-gray-900/90 backdrop-blur-lg shadow-lg border-b border-gray-700/50'
              : 'bg-white/90 backdrop-blur-lg shadow-lg border-b border-gray-200/50'
            : 'bg-transparent'
        }`}
        style={{ cursor: 'pointer' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo */}
            <div 
              className="flex-shrink-0 group"
              onMouseEnter={() => handleHover('logo')}
              onMouseLeave={handleLeave}
            >
              <div className="relative flex items-center space-x-3">
                <div className="relative">
                  <img
                    src="/logo_black.svg"
                    alt="Company Logo"
                    className="h-8 w-auto transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 -m-1"></div>
                </div>

                <h1 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent transition-all duration-300 group-hover:scale-105">
                  Dashboard
                </h1>
                <div className="absolute -inset-2 bg-gradient-to-r from-indigo-600/20 via-purple-600/20 to-pink-600/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm"></div>
              </div>
            </div>

            {/* Desktop Navigation - Horizontal Card Style */}
            <div className="hidden md:block relative overflow-visible flex-1 mx-4 lg:mx-8">
              <div className="relative h-16 mb-2 z-50 mt-3">
                <div className="absolute left-4 lg:left-8 right-16 overflow-visible">
                {getNavItems().map((item, index) => (
                  <button
                    key={item.label}
                    onClick={() => handleTabClick(item.key)}
                    onMouseEnter={() => setHoveredTab(item.key)}
                    onMouseLeave={() => setHoveredTab(null)}
                    style={getTabStyle(index, item.key, getNavItems().length)}
                    title={item.label} // Add tooltip for full text visibility
                    className={`absolute px-5 py-2.5 h-12 min-w-[160px] lg:min-w-[170px] xl:min-w-[180px] max-w-[220px] lg:max-w-[240px] xl:max-w-[260px] rounded-lg font-medium text-sm transition-all duration-300 overflow-visible whitespace-nowrap ${
                      activeTab === item.key
                        ? `${isDarkMode ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/25 border border-purple-400/30' : 'bg-blue-500 text-white shadow-lg shadow-blue-200'}`
                        : hoveredTab === item.key
                        ? `${isDarkMode ? 'bg-gray-700 text-gray-100 shadow-xl shadow-black/20 border border-gray-500/40' : 'bg-white text-gray-800 shadow-xl border border-gray-200'}`
                        : `${isDarkMode ? 'bg-gray-800/90 text-gray-300 shadow-lg shadow-black/20 border border-gray-600/30 hover:bg-gray-700/90 hover:border-gray-500/40 hover:shadow-xl hover:shadow-black/30' : 'bg-gray-100 text-gray-600 shadow-lg border border-gray-200/50 hover:bg-gray-50 hover:shadow-xl hover:border-gray-300'}`
                    }`}
                  >
                    <div className="flex items-center justify-center space-x-2 w-full">
                      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {item.key === 'tasks' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />}
                        {item.key === 'create' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />}
                        {item.key === 'temporary' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 9l2 2 4-4" />}
                        {item.key === 'historical' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />}
                        {item.key === 'users' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />}
                        {item.key === 'your-tasks' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />}
                        {item.key === 'assigned-by-you' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />}
                        {item.key === 'assigned-to-you' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />}
                      </svg>
                      <span className="text-sm font-medium flex-1 text-center leading-tight overflow-hidden text-ellipsis">
                        {windowWidth < 768 ? truncateLabel(item.label, 10) : item.label}
                      </span>
                      {item.count > 0 && (
                        <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full flex-shrink-0 ${
                          activeTab === item.key
                            ? isDarkMode
                              ? 'bg-white/15 text-white/90 border border-white/10'
                              : 'bg-white/20 text-white'
                            : isDarkMode 
                              ? 'bg-gray-900/80 text-gray-300 border border-gray-700'
                              : 'bg-blue-100 text-blue-800'
                        }`}>
                          {item.count}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
                </div>
              </div>
            </div>

            {/* Right Section */}
            <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-4">


              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="relative p-2 rounded-full bg-gray-100 hover:bg-gradient-to-r hover:from-indigo-100 hover:to-purple-100 transition-all duration-300 group"
                onMouseEnter={() => handleHover('theme')}
                onMouseLeave={handleLeave}
              >
                {isDarkMode ? (
                  <svg className="w-5 h-5 text-gray-600 group-hover:text-indigo-600 transition-all duration-300 group-hover:animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5 text-gray-600 group-hover:text-indigo-600 transition-all duration-300 group-hover:animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                )}
              </button>

              {/* Profile Dropdown */}
              <div className="relative hidden md:block">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center space-x-2 p-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 group relative"
                  // onMouseEnter={() => handleHover('profile')}
                  onMouseEnter={() => setIsProfileOpen(true)}
                  // onMouseLeave={handleLeave}
                  
                >
                  <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                    <span className="text-indigo-600 text-sm font-semibold">
                      {(userInfo?.name || currentRole || 'U').charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <svg 
                    className={`w-4 h-4 text-white transition-transform duration-300 ${
                      isProfileOpen ? 'rotate-180' : 'group-hover:rotate-180'
                    }`} 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>

                  {/* Red Dot for Notifications or Unavailable Users */}
                  {(unreadCount > 0 || ((currentRole === 'admin' || currentRole === 'superadmin') && tabCounts.unavailable > 0)) && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse border-2 border-white">
                    </div>
                  )}
                </button>

                {/* Profile Dropdown Menu */}
                {isProfileOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden animate-in slide-in-from-top-2 duration-300"
                    onMouseEnter={() => handleHover('dropdown')}
                    onMouseLeave={() => setIsProfileOpen(false)}
                  >
                    <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-100">
                      <div className="flex space-x-0">
                        <div>
                          <p className="font-semibold text-gray-900">{userInfo?.name || 'User'}</p>
                          <p className="text-sm text-gray-600">{userInfo?.email || 'user@example.com'}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="py-2">
                      {/* Notifications Button */}
                      <button
                        onClick={() => {
                          if (onTabChange) {
                            onTabChange('notifications');
                          }
                          setIsProfileOpen(false);
                        }}
                        className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gradient-to-r hover:from-purple-50 hover:to-purple-100 hover:text-purple-600 transition-all duration-200 group"
                      >
                        <div className="relative">
                          <svg className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9z" />
                            <circle cx="12" cy="20" r="3" fill="currentColor" />
                          </svg>

                          {unreadCount > 0 && (
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
                          )}
                        </div>
                        <span className="font-medium">Notifications</span>
                        {unreadCount > 0 && (
                          <span className="ml-auto bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                            {unreadCount > 9 ? '9+' : unreadCount}
                          </span>
                        )}
                      </button>

                      {/* Unavailable Users Button - Only for admin users */}
                      {(currentRole === 'admin' || currentRole === 'superadmin') && (
                        <button
                          onClick={() => {
                            if (onTabChange) {
                              onTabChange('unavailable');
                            }
                            setIsProfileOpen(false);
                          }}
                          className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 hover:text-blue-600 transition-all duration-200 group"
                        >
                          <svg className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span className="font-medium text-sm">Unavailable Users</span>
                          {tabCounts.unavailable > 0 && (
                            <span className="ml-auto bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                              {tabCounts.unavailable > 9 ? '9+' : tabCounts.unavailable}
                            </span>
                          )}
                        </button>
                      )}

                      {/* Mark Unavailability Button - Only for non-admin users */}
                      {currentRole !== 'admin' && currentRole !== 'superadmin' && (
                        <button
                          onClick={() => setIsMarkUnavailableOpen(true)}
                          className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100 hover:text-orange-600 transition-all duration-200 group"
                        >
                          <svg className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span className="font-medium">Mark Unavailable</span>
                        </button>
                      )}

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gradient-to-r hover:from-red-50 hover:to-red-100 hover:text-red-600 transition-all duration-200 group"
                      >
                        <svg className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        <span className="font-medium">Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-1.5 sm:p-2 rounded-full bg-gray-100 hover:bg-gradient-to-r hover:from-indigo-100 hover:to-purple-100 transition-all duration-300 -mr-1 sm:-mr-2"
                onMouseEnter={() => handleHover('menu')}
                onMouseLeave={handleLeave}
              >
                {isMobileMenuOpen ? (
                  <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600 transition-transform duration-300 rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div
            className={`md:hidden backdrop-blur-lg border-t animate-in slide-in-from-top-4 duration-300 ${
              isDarkMode
                ? 'bg-gray-900/95 border-gray-700/50'
                : 'bg-white/95 border-gray-200/50'
            }`}
            onMouseEnter={() => handleHover('mobile-menu')}
            onMouseLeave={handleLeave}
          >
            <div className="px-4 py-6 space-y-4">
              {/* Mobile User Info */}
              <div className="flex items-center space-x-3 px-3 py-3 rounded-lg bg-gradient-to-r from-indigo-50 to-purple-50 relative">
                <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0 relative">
                  <span className="text-white text-sm font-semibold">
                    {(userInfo?.name || currentRole || 'U').charAt(0).toUpperCase()}
                  </span>
                  {/* Mobile Red Dot for Notifications or Unavailable Users */}
                  {(unreadCount > 0 || ((currentRole === 'admin' || currentRole === 'superadmin') && tabCounts.unavailable > 0)) && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse border border-white">
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-sm truncate text-gray-900">
                    {userInfo?.name || 'User'}
                  </p>
                  <p className="text-xs text-gray-600">
                    {userInfo?.email || 'user@example.com'}
                  </p>
                </div>
              </div>

              {/* Mobile Notifications Button */}
              <button
                onClick={() => {
                  if (onTabChange) {
                    onTabChange('notifications');
                  }
                  setIsMobileMenuOpen(false);
                }}
                className="w-fit flex items-center space-x-3 p-3 rounded-xl bg-gradient-to-r from-gray-100 to-purple-100 hover:from-gray-300 hover:to-purple-200 text-black transition-all duration-300 group"
              >
                <svg className="w-5 h-5 transition-transform duration-300 group-hover:rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM11 19H6a2 2 0 01-2-2V7a2 2 0 012-2h8a2 2 0 012 2v4m-5 8V9a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h3z" />
                </svg>
                <span className="font-medium">Notifications</span>
                {unreadCount > 0 && (
                  <span className="ml-auto bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Department Selector */}
              <div className="px-2">
                <DepartmentSelect size="sm" />
                {!currentDepartment && departmentRoles && departmentRoles.length === 0 && (
                  <div className={`mt-2 text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1 px-2`}>
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    Ask Admins to assign you a department
                  </div>
                )}
              </div>

              {/* Unavailable Users Button - Only for admin users */}
              {(currentRole === 'admin' || currentRole === 'superadmin') && (
                <button
                  onClick={() => {
                    if (onTabChange) {
                      onTabChange('unavailable');
                    }
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-fit flex items-center space-x-3 p-3 rounded-xl bg-gradient-to-r from-gray-100 to-blue-100 hover:from-gray-300 hover:to-blue-200 text-black transition-all duration-300 group"
                >
                  <svg className="w-5 h-5 transition-transform duration-300 group-hover:rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-medium">Unavailable Users</span>
                  {tabCounts.unavailable > 0 && (
                    <span className="ml-auto bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                      {tabCounts.unavailable > 9 ? '9+' : tabCounts.unavailable}
                    </span>
                  )}
                </button>
              )}

              {/* Mark Unavailability Button - Only for non-admin users */}
              {currentRole !== 'admin' && currentRole !== 'superadmin' && (
                <button
                  onClick={() => setIsMarkUnavailableOpen(true)}
                  className="w-fit flex items-center space-x-3 p-3 rounded-xl bg-gradient-to-r from-gray-100 to-blue-100 hover:from-gray-300 hover:to-blue-200 text-black transition-all duration-300 group"
                >
                  <svg className="w-5 h-5 transition-transform duration-300 group-hover:rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-medium">Mark Unavailable</span>
                </button>
              )}

              {/* Navigation Items - Card Style */}
              <div className="space-y-3 p-2">
                {getNavItems().map((item, index) => (
                  <button
                    key={item.label}
                    className={`w-full py-3 px-4 font-medium text-sm rounded-lg transition-all duration-300 cursor-pointer transform hover:scale-[1.02] ${
                      activeTab === item.key
                        ? `${isDarkMode ? 'bg-purple-500 text-white shadow-purple-200/50' : 'bg-blue-500 text-white shadow-blue-200'} shadow-lg`
                        : hoveredTab === item.key
                        ? `${isDarkMode ? 'bg-gray-700 text-gray-100 shadow-xl border border-gray-600' : 'bg-white text-gray-800 shadow-xl border border-gray-200'}`
                        : `${isDarkMode ? 'bg-gray-800 text-gray-300 shadow-md hover:bg-gray-700' : 'bg-gray-100 text-gray-600 shadow-md hover:bg-gray-50'}`
                    }`}
                    style={{
                      animationDelay: `${index * 100}ms`,
                      transform: `translateY(${activeTab === item.key ? '-4px' : '0'})`,
                    }}
                    onMouseEnter={() => setHoveredTab(item.key)}
                    onMouseLeave={() => setHoveredTab(null)}
                    onClick={() => {
                      handleTabClick(item.key);
                      setIsMobileMenuOpen(false);
                    }}
                  >
                    <div className="flex items-center space-x-3 transition-colors duration-300">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {item.key === 'tasks' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />}
                        {item.key === 'create' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />}
                        {item.key === 'temporary' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 9l2 2 4-4" />}
                        {item.key === 'historical' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />}
                        {item.key === 'users' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />}
                        {item.key === 'your-tasks' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />}
                        {item.key === 'assigned-by-you' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />}
                        {item.key === 'assigned-to-you' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />}
                      </svg>
                      <span className="font-medium">
                        {item.label}
                      </span>
                      {item.count > 0 && (
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ml-auto ${
                          isDarkMode ? 'bg-blue-900 text-blue-200' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {item.count}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>

            <button 
            onClick={handleLogout}
            class="group relative p-0.5 bg-gradient-to-r from-red-500 via-pink-500 to-orange-500 rounded-4xl hover:shadow-2xl hover:shadow-pink-500/20 transition-all duration-300 transform hover:scale-105 active:scale-95 animate-pulse-slow hover:animate-none">
              <div className={`${colors.bg.tertiary} rounded-4xl px-6 py-3 transition-colors duration-300`}>
                  <div className="flex items-center space-x-2 text-white">
                      <svg className="w-4 h-4 text-red-400 group-hover:text-pink-400 transition-colors duration-300 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                      </svg>
                      <span className={`${colors.text.primary} font-medium`}>Logout</span>
                  </div>
              </div>
          </button>


            </div>
          </div>
        )}
        </div>
      </header>

      <MarkUnavailableModal
        isOpen={isMarkUnavailableOpen}
        onClose={() => setIsMarkUnavailableOpen(false)}
        onSuccess={(message) => {
          alert(message);
        }}
        userInfo={userInfo}
      />
    </div>
  );
};

export default Header;
