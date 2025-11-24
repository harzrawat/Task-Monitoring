import React, { useContext } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Login from '../pages/Login';
import DashboardAdmin from '../pages/DashboardAdmin';
import DashboardSuperAdmin from '../pages/DashboardSuperAdmin';
import DashboardUser from '../pages/DashboardUser';

const Router = () => {
  const { user, currentRole } = useContext(AuthContext);

  if (!user) {
    return <Login />;
  }

  // For non-active users, redirect to login
  if (user.flag !== "active") {
    // Clear token and redirect to login
    localStorage.removeItem('token');
    return <Login />;
  }

  // Check if user is active but has no department roles
  if (user.flag === "active" && (!currentRole || !['superadmin', 'admin', 'user'].includes(currentRole))) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-amber-600 mb-4">No Department Assigned</h1>
          <p className="text-gray-600 mb-4">
            You have not been assigned a role in any department yet.
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 max-w-md mx-auto">
            <div className="flex items-center gap-2 text-amber-700">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="font-medium">Ask Admins to assign you a department</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Role is now determined by the currently selected department
  const userRole = currentRole;

  return (
    <Routes>
      {userRole === 'superadmin' && <Route path="/*" element={<DashboardSuperAdmin />} />}
      {userRole === 'admin' && <Route path="/*" element={<DashboardAdmin />} />}
      {userRole === 'user' && <Route path="/*" element={<DashboardUser />} />}
    </Routes>
  );
};

export default Router;
