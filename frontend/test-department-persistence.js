/**
 * Department Persistence Test Script
 * 
 * This script can be run in the browser console to test department persistence functionality.
 * It simulates the department selection and persistence behavior.
 */

console.log('🧪 Testing Department Persistence...');

// Test 1: Check if localStorage is available
function testLocalStorage() {
  console.log('\n📋 Test 1: localStorage Availability');
  try {
    localStorage.setItem('test', 'value');
    const testValue = localStorage.getItem('test');
    localStorage.removeItem('test');
    
    if (testValue === 'value') {
      console.log('✅ localStorage is working correctly');
      return true;
    } else {
      console.log('❌ localStorage test failed');
      return false;
    }
  } catch (error) {
    console.log('❌ localStorage is not available:', error);
    return false;
  }
}

// Test 2: Simulate department selection and persistence
function testDepartmentPersistence() {
  console.log('\n📋 Test 2: Department Selection Persistence');
  
  const testDepartments = ['Engineering', 'Marketing', 'Sales'];
  const selectedDepartment = testDepartments[1]; // Marketing
  
  // Simulate saving department
  localStorage.setItem('selectedDepartment', selectedDepartment);
  console.log(`💾 Saved department: ${selectedDepartment}`);
  
  // Simulate retrieving department
  const savedDepartment = localStorage.getItem('selectedDepartment');
  console.log(`📖 Retrieved department: ${savedDepartment}`);
  
  if (savedDepartment === selectedDepartment) {
    console.log('✅ Department persistence is working correctly');
    return true;
  } else {
    console.log('❌ Department persistence test failed');
    return false;
  }
}

// Test 3: Test department validation
function testDepartmentValidation() {
  console.log('\n📋 Test 3: Department Validation');
  
  const mockUserRoles = [
    { department_name: 'Engineering', role: 'admin' },
    { department_name: 'Marketing', role: 'user' },
    { department_name: 'Sales', role: 'user' }
  ];
  
  const savedDepartment = localStorage.getItem('selectedDepartment');
  const isValidDepartment = mockUserRoles.some(role => role.department_name === savedDepartment);
  
  console.log(`🔍 Saved department: ${savedDepartment}`);
  console.log(`🔍 Available departments: ${mockUserRoles.map(r => r.department_name).join(', ')}`);
  console.log(`🔍 Is valid: ${isValidDepartment}`);
  
  if (isValidDepartment) {
    console.log('✅ Saved department is valid for current user');
    return true;
  } else {
    console.log('⚠️  Saved department is not valid, should fallback to highest priority role');
    return false;
  }
}

// Test 4: Test department clearing
function testDepartmentClearing() {
  console.log('\n📋 Test 4: Department Clearing');
  
  // Clear the saved department
  localStorage.removeItem('selectedDepartment');
  const clearedDepartment = localStorage.getItem('selectedDepartment');
  
  if (clearedDepartment === null) {
    console.log('✅ Department clearing is working correctly');
    return true;
  } else {
    console.log('❌ Department clearing test failed');
    return false;
  }
}

// Run all tests
function runAllTests() {
  console.log('🚀 Starting Department Persistence Tests...\n');
  
  const results = {
    localStorage: testLocalStorage(),
    persistence: testDepartmentPersistence(),
    validation: testDepartmentValidation(),
    clearing: testDepartmentClearing()
  };
  
  console.log('\n📊 Test Results Summary:');
  console.log('========================');
  Object.entries(results).forEach(([test, passed]) => {
    console.log(`${passed ? '✅' : '❌'} ${test}: ${passed ? 'PASSED' : 'FAILED'}`);
  });
  
  const allPassed = Object.values(results).every(result => result);
  console.log(`\n${allPassed ? '🎉 All tests passed!' : '⚠️  Some tests failed.'}`);
  
  return allPassed;
}

// Export for use in browser console
window.testDepartmentPersistence = {
  runAllTests,
  testLocalStorage,
  testDepartmentPersistence,
  testDepartmentValidation,
  testDepartmentClearing
};

console.log('📝 Test functions available as: window.testDepartmentPersistence');
console.log('💡 Run: window.testDepartmentPersistence.runAllTests() to execute all tests');
