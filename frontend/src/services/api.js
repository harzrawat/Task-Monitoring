import axios from 'axios';
import config from '../config/env.js';

const API = axios.create({ baseURL: config.API_BASE_URL });

API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }

  return req;
});

API.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/';
    } else if (error.response?.status === 403) {
      const message = error.response?.data?.msg || error.response?.data?.message || error.response?.data?.error;
      if (message && message.includes('suspended')) {
        localStorage.removeItem('token');
        alert('Your account has been suspended. Please contact the administrator.');
        window.location.href = '/';
      } else if (message && message.includes('department')) {
        localStorage.removeItem('token');
        alert(message);
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

export const googleLogin = () => {
  const loginUrl = `${config.API_BASE_URL}/login/google`;
  window.location.href = loginUrl;
};
// you will not find this in any route in backend because:
// The Google login flow is implemented using Flask-Dance in the backend.
// The create_google_blueprint function in app/utils/google_auth.py creates
// a Flask-Dance blueprint for Google OAuth and registers it with the Flask app under
// the URL prefix /login in app/__init__.py.
// This means the route /login/google is automatically created by Flask-Dance
// as part of the Google OAuth blueprint.



export const getUserProfile = () => {
  return API.get('/user/profile');
};
export const getUserData = () => API.get('/user/data');
export const getUserTasks = (department) => API.get('/user/tasks', { params: { department } });
export const updateTaskStatus = (taskId, status) => API.post('/user/tasks/update-status', { task_id: taskId, status });
export const addTaskComment = (taskId, text) => API.post('/user/tasks/comment', { task_id: taskId, text });

// Auth endpoints
export const logout = () => {
  return API.post('/auth/logout');
};

// Admin endpoints
export const createTask = (taskData) => API.post('/admin/tasks/create', taskData);
export const getAllTasks = (department) => API.get('/admin/tasks', { params: { department } });
export const getTasksByDate = (date, department) => API.get('/admin/tasks/by-date', { params: { date, department } });
export const getUsersForAssignment = (department) => API.get('/admin/users', { params: { department } });
export const adminUpdateTaskStatus = (taskId, status) => API.post('/admin/tasks/update-status', { task_id: taskId, status });
export const adminAddComment = (taskId, text) => API.post('/admin/tasks/comment', { task_id: taskId, text });
export const updateTask = (taskId, taskData) => {
  return API.put(`/admin/tasks/${taskId}`, taskData);
};
export const deleteTask = (taskId) => {
  return API.delete(`/admin/tasks/${taskId}`);
};

export const getAllTemporaryTasks = (department = null) => {
  const params = department ? { department } : {};
  return API.get('/admin/temporary-tasks', { params });
};
export const getScheduledTasks = (department) => API.get('/admin/scheduled-tasks', { params: { department } });

// User management endpoints
export const getAllUsersForManagement = () => API.get('/admin/users/all');
export const updateUserFlag = (email, action) => API.post('/admin/users/update-flag', { email, action });
export const markUserUnavailable = (data) => API.post('/user/mark-unavailable', data);

// Unavailable users management (Admin only)
export const getUnavailableUsers = () => API.get('/admin/unavailable-users');
export const assignTasksForUnavailableUser = (data) => API.post('/admin/unavailable-users/assign', data);
export const declineUnavailableUserRequest = (user_email) => API.post('/admin/unavailable-users/decline', { user_email });


// Temporary task assignment functions
export const assignTaskTemporarily = (taskData) => API.post('/user/tasks/assign-temporarily', taskData);
export const updateTemporaryTaskStatus = (taskId, status) => API.post('/user/temporary-tasks/update-status', { task_id: taskId, status });

// User endpoints for getting users (for task assignment)
export const getUsersForUserAssignment = () => API.get('/user/users');

// Temporary task management functions
export const getAllUserTemporaryTasks = (department = null) => {
  const params = department ? { department } : {};
  return API.get('/user/temporary-tasks/my-tasks', { params });
};
export const updateTemporaryAssignment = (taskData) => API.put('/user/temporary-tasks/update-assignment', taskData);
export const deleteTemporaryAssignment = (taskId) => API.delete('/user/temporary-tasks/delete-assignment', { data: { obj_id: taskId } });

// Notification endpoints
export const getNotifications = (limit = 50, skip = 0) => API.get(`/user/notifications?limit=${limit}&skip=${skip}`);
export const getUnreadCount = () => API.get('/user/notifications/unread-count');
export const markAllNotificationsRead = () => API.post('/user/notifications/mark-all-read'); // Used when closing notification section
export const deleteNotification = (notificationId) => API.delete(`/user/notifications/${notificationId}`);
export const deleteAllNotifications = () => API.delete('/user/notifications/all');

// Department management endpoints
export const createDepartmentAndAssignUsers = (departmentName, userEmails) => API.post('/admin/departments/create-and-assign', { department_name: departmentName, user_emails: userEmails });
export const deleteDepartment = (departmentName, confirmationName) => API.delete('/superadmin/departments/delete', { data: { department_name: departmentName, confirmation_name: confirmationName } });

// SuperAdmin endpoints
export const getUserDepartmentsForManagement = () => API.get('/superadmin/departments');
export const getSuperAdminStats = () => API.get('/superadmin/stats');
export const getUsersWithDepartmentRoles = (department) => {
  const url = `/departments/users/with-roles${department ? `?department=${encodeURIComponent(department)}` : ''}`;
  console.log('=== DEBUG: getUsersWithDepartmentRoles ===');
  console.log('Department parameter:', department);
  console.log('Full URL being called:', url);
  console.log('=== END DEBUG: getUsersWithDepartmentRoles ===');
  return API.get(url);
};
export const updateUserDepartmentRole = (data) => API.post('/admin/users/update-role', data);
