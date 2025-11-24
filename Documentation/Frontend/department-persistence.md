# Department Persistence Feature 📁

## Overview

The Department Persistence feature automatically saves and restores the user's selected department preference across browser sessions, similar to how the theme system works. This ensures a consistent user experience by remembering the last selected department.

## How It Works

### 1. **Automatic Persistence**
When a user selects a department from the dropdown, it's automatically saved to the browser's `localStorage` with the key `'selectedDepartment'`.

### 2. **Smart Validation**
On login or page refresh, the system validates the saved department against the user's current permissions:
- ✅ **Valid Department**: Restores the saved department
- ❌ **Invalid Department**: Falls back to the highest priority role
- 🔄 **No Saved Department**: Uses the default selection logic

### 3. **Cross-Session Persistence**
The department preference persists across:
- ✅ Page refreshes
- ✅ Browser restarts
- ✅ Logout/login cycles
- ✅ Different browser sessions (same browser)

## Implementation Details

### AuthContext Functions

```javascript
// Save department to localStorage
const saveDepartment = (departmentName) => {
  if (departmentName) {
    localStorage.setItem('selectedDepartment', departmentName);
  } else {
    localStorage.removeItem('selectedDepartment');
  }
};

// Get saved department from localStorage
const getSavedDepartment = () => {
  return localStorage.getItem('selectedDepartment');
};

// Validate if department is still available for user
const isValidDepartment = (departmentName, roles) => {
  if (!departmentName || !roles) return false;
  return roles.some(role => role.department_name === departmentName);
};

// Clear saved department preference
const clearSavedDepartment = () => {
  localStorage.removeItem('selectedDepartment');
};
```

### Department Selection Logic

```javascript
const switchDepartment = (departmentName) => {
  if (user?.is_superadmin) {
    setCurrentDepartment(departmentName);
    setCurrentRole('superadmin');
    saveDepartment(departmentName); // ✅ Save to localStorage
  } else {
    const roleInfo = departmentRoles.find(role => role.department_name === departmentName);
    if (roleInfo) {
      setCurrentDepartment(departmentName);
      setCurrentRole(roleInfo.role);
      saveDepartment(departmentName); // ✅ Save to localStorage
    }
  }
};
```

### Initialization Logic

```javascript
// On login/refresh
const savedDepartment = getSavedDepartment();
const isSavedDepartmentValid = isValidDepartment(savedDepartment, roles);

if (isSavedDepartmentValid) {
  // ✅ Use saved department
  setCurrentDepartment(savedDepartment);
  setCurrentRole(roleInfo.role);
} else {
  // 🔄 Fallback to default logic
  const highestPriorityRole = getHighestPriorityRole(roles);
  setCurrentDepartment(highestPriorityRole.department_name);
  setCurrentRole(highestPriorityRole.role);
  saveDepartment(highestPriorityRole.department_name);
}
```

## User Experience

### For Regular Users
1. **First Login**: Department is selected based on highest priority role
2. **Department Switch**: New selection is saved automatically
3. **Next Login**: Previously selected department is restored
4. **Invalid Department**: Automatically falls back to highest priority role

### For SuperAdmins
1. **First Login**: First available department is selected
2. **Department Switch**: Can switch to any department, selection is saved
3. **Next Login**: Previously selected department is restored
4. **Department Deleted**: Falls back to first available department

## Testing

### Browser Console Test
You can test the department persistence functionality using the provided test script:

```javascript
// Load the test script
// Then run in browser console:
window.testDepartmentPersistence.runAllTests();
```

### Manual Testing Steps
1. **Login** to the application
2. **Select a department** from the dropdown
3. **Refresh the page** - department should remain selected
4. **Logout and login again** - department should be restored
5. **Try different browsers** - department should persist in same browser

## API Reference

### AuthContext Methods

| Method | Description | Parameters | Returns |
|--------|-------------|------------|---------|
| `switchDepartment(departmentName)` | Switch to a department and save preference | `string` | `void` |
| `clearSavedDepartment()` | Clear saved department preference | None | `void` |

### localStorage Keys

| Key | Description | Value |
|-----|-------------|-------|
| `selectedDepartment` | Saved department name | `string \| null` |

## Error Handling

### Invalid Department Scenarios
- **Department Deleted**: User is automatically switched to highest priority role
- **User Removed from Department**: Falls back to available departments
- **Role Changes**: Department is validated against new permissions

### Fallback Logic
1. Check if saved department is valid
2. If invalid, use highest priority role
3. If no roles available, set to `null`
4. Save the fallback selection

## Security Considerations

### Data Privacy
- Department preference is stored locally in browser
- No sensitive data is transmitted
- Preference is user-specific per browser

### Permission Validation
- Saved departments are validated against current user permissions
- Invalid departments are automatically corrected
- No unauthorized department access is possible

## Troubleshooting

### Common Issues

**Q: Department doesn't persist after logout/login?**
A: Check if the user still has access to that department. The system validates permissions on each login.

**Q: Department changes automatically?**
A: This happens when the saved department is no longer valid for the user (e.g., department deleted, user removed).

**Q: How to reset department preference?**
A: Use `clearSavedDepartment()` function or manually clear `localStorage.selectedDepartment`.

### Debug Information
```javascript
// Check saved department
console.log('Saved department:', localStorage.getItem('selectedDepartment'));

// Check current user roles
console.log('User roles:', departmentRoles);

// Validate saved department
const isValid = departmentRoles.some(role => 
  role.department_name === localStorage.getItem('selectedDepartment')
);
console.log('Is saved department valid:', isValid);
```

## Future Enhancements

### Potential Improvements
- **Cross-browser sync**: Sync preferences across different browsers
- **Server-side preferences**: Store preferences on server for cross-device sync
- **Preference management UI**: Allow users to manage saved preferences
- **Department history**: Remember last N departments for quick switching

### Configuration Options
- **Auto-save delay**: Delay saving to avoid rapid localStorage writes
- **Validation frequency**: How often to validate saved departments
- **Fallback strategy**: Customize fallback logic for different scenarios
