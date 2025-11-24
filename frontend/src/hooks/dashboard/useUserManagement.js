import { updateUserFlag, updateUserDepartmentRole } from '../../services/api';

export const useUserManagement = (loadAllUsers, loadSuperAdminDepartments) => {
  
  const handleUserUpdate = async (email, action) => {
    try {
      await updateUserFlag(email, action);
      // Reload users to reflect changes
      loadAllUsers();
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  };

  const handleUserRoleChange = async (userEmail, department, newRole) => {
    try {
      await updateUserDepartmentRole({
        user_email: userEmail,
        department: department,
        new_role: newRole
      });
      alert(`Successfully updated ${userEmail}'s role to ${newRole} in ${department}`);
      // Reload users to reflect changes
      loadAllUsers();
      // Also reload department data if needed
      if (loadSuperAdminDepartments) {
        loadSuperAdminDepartments();
      }
    } catch (error) {
      const errorMessage = error.response?.data?.msg || 'Failed to update user role';
      alert(errorMessage);
    }
  };

  return {
    handleUserUpdate,
    handleUserRoleChange
  };
};
