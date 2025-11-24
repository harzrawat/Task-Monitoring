/**
 * Services module - Re-exports all API functions with clear grouping for better organization
 * This file provides a clean interface to import API functions throughout the application
 * 
 * Usage:
 * import { createTask, getUserProfile, updateTaskStatus } from '../services';
 * 
 * @module Services
 */

export {
  // Authentication Operations
  googleLogin,
  getUserProfile,
  logout,

  // User Task Operations
  getUserTasks,
  updateTaskStatus,
  addTaskComment,

  // Admin Task Operations
  createTask,
  getAllTasks,
  getTasksByDate,
  adminUpdateTaskStatus,
  adminAddComment,
  updateTask,
  deleteTask,

  // User Management Operations
  getUsersForAssignment,
  getAllUsersForManagement,
  updateUserFlag,
  markUserUnavailable,

  // Temporary Task Operations
  getAllTemporaryTasks,
  assignTaskTemporarily,
  updateTemporaryTaskStatus,
  addCommentToTemporaryTask,
  getAllUserTemporaryTasks,
  updateTemporaryAssignment,
  deleteTemporaryAssignment,
  getUsersForUserAssignment,

  // Unavailable User Operations
  getUnavailableUsers,
  assignTasksForUnavailableUser,
} from './api';
