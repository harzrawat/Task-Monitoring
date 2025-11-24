import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { 
  getAllTasks, 
  getAllTemporaryTasks, 
  getTasksByDate, 
  getUsersWithDepartmentRoles, 
  getUnavailableUsers, 
  getScheduledTasks,
  getUserDepartmentsForManagement
} from '../../services/api';
import { useRealTimeTaskList } from '../useRealTimeTaskUpdates';

export const useDashboardData = (currentRole) => {
  const { currentDepartment } = useContext(AuthContext);
  
  // State for all data
  const [tasks, setTasks] = useState([]);
  const [temporaryTasks, setTemporaryTasks] = useState([]);
  const [scheduledTasks, setScheduledTasks] = useState([]);
  const [historicalTasks, setHistoricalTasks] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [unavailableUsers, setUnavailableUsers] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [superAdminDepartments, setSuperAdminDepartments] = useState([]);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [loadingTemporary, setLoadingTemporary] = useState(false);
  const [loadingHistorical, setLoadingHistorical] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingUnavailable, setLoadingUnavailable] = useState(false);

  // Real-time task updates
  useRealTimeTaskList(tasks, setTasks);

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          loadTemporaryTasks(currentDepartment),
          loadAllUsers(),
          loadUnavailableUsers(),
          ...(currentRole === 'superadmin' ? [loadSuperAdminDepartments()] : [])
        ]);

        // Initialize with yesterday's date
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const defaultDate = yesterday.toISOString().split('T')[0];
        setSelectedDate(defaultDate);
        // Only load historical tasks if there's a department
        if (currentDepartment) {
          await loadHistoricalTasks(defaultDate, currentDepartment);
        }
      } catch (error) {
        console.error('Error loading initial data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, [currentRole]);

  // Load tasks when department changes
  useEffect(() => {
    if (currentDepartment) {
      loadTasks(currentDepartment);
      loadTemporaryTasks(currentDepartment);
      loadScheduledTasks(currentDepartment);
      loadHistoricalTasks(selectedDate, currentDepartment);
      if (currentRole === 'superadmin') {
        loadAllUsers();
      }
    } else {
      setTasks([]);
      setTemporaryTasks([]);
      setScheduledTasks([]);
      setHistoricalTasks([]);
      // For superadmin, still load all users even when no department is selected
      if (currentRole === 'superadmin') {
        loadAllUsers();
      }
    }
  }, [currentDepartment, currentRole]);

  // Data loading functions
  const loadTasks = async (department) => {
    if (!department) {
      setTasks([]);
      return;
    }
    setLoadingTasks(true);
    try {
      const res = await getAllTasks(department);
      setTasks(res.data || res);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoadingTasks(false);
    }
  };

  const loadTemporaryTasks = async (department) => {
    setLoadingTemporary(true);
    try {
      // For superadmin, if no department is selected, pass null to get all temporary tasks
      const departmentParam = department || null;
      const res = await getAllTemporaryTasks(departmentParam);
      setTemporaryTasks(res.data || res);
    } catch (error) {
      console.error('Error loading temporary tasks:', error);
    } finally {
      setLoadingTemporary(false);
    }
  };

  const loadScheduledTasks = async (department) => {
    if (!department) {
      setScheduledTasks([]);
      return;
    }
    try {
      const res = await getScheduledTasks(department);
      setScheduledTasks(res.data || res);
    } catch (error) {
      console.error('Error loading scheduled tasks:', error);
    }
  };

  const loadAllUsers = async () => {
    setLoadingUsers(true);
    try {
      // For superadmin, if no department is selected, pass undefined to get all users
      const departmentParam = currentDepartment || undefined;
      console.log('=== DEBUG: loadAllUsers ===');
      console.log('Current department:', currentDepartment);
      console.log('Department param being sent:', departmentParam);
      console.log('Current role:', currentRole);
      
      const res = await getUsersWithDepartmentRoles(departmentParam);
      console.log('API response:', res);
      console.log('Response data:', res.data);
      console.log('Response type:', typeof res.data);
      console.log('Response is array:', Array.isArray(res.data));
      
      const usersToSet = res.data || res;
      console.log('Users to set:', usersToSet);
      console.log('Users to set length:', usersToSet ? usersToSet.length : 'null/undefined');
      console.log('=== END DEBUG: loadAllUsers ===');
      
      setAllUsers(usersToSet);
    } catch (error) {
      console.error('Error loading users:', error);
      console.error('Error details:', error.response?.data || error.message);
    } finally {
      setLoadingUsers(false);
    }
  };

  const loadUnavailableUsers = async () => {
    setLoadingUnavailable(true);
    try {
      const res = await getUnavailableUsers();
      setUnavailableUsers(res.data || []);
    } catch (error) {
      console.error('Error loading unavailable users:', error);
    } finally {
      setLoadingUnavailable(false);
    }
  };

  const loadHistoricalTasks = async (date, department) => {
    if (!date || !department) {
      setHistoricalTasks([]);
      return;
    }
    setLoadingHistorical(true);
    try {
      const res = await getTasksByDate(date, department);
      setHistoricalTasks(res.data || res);
    } catch (error) {
      console.error('Error loading historical tasks:', error);
    } finally {
      setLoadingHistorical(false);
    }
  };

  const loadSuperAdminDepartments = async () => {
    try {
      const res = await getUserDepartmentsForManagement();
      setSuperAdminDepartments(res.data.departments || []);
    } catch (error) {
      console.error('Error loading superadmin departments:', error);
    }
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
    // Only load historical tasks if there's a department
    if (currentDepartment) {
      loadHistoricalTasks(date, currentDepartment);
    }
  };

  return {
    // Data
    tasks,
    temporaryTasks,
    scheduledTasks,
    historicalTasks,
    allUsers,
    unavailableUsers,
    selectedDate,
    superAdminDepartments,
    
    // Loading states
    loading,
    loadingTasks,
    loadingTemporary,
    loadingHistorical,
    loadingUsers,
    loadingUnavailable,
    
    // Functions
    loadTasks,
    loadTemporaryTasks,
    loadScheduledTasks,
    loadAllUsers,
    loadUnavailableUsers,
    loadHistoricalTasks,
    loadSuperAdminDepartments,
    handleDateChange,
    setTasks
  };
};
