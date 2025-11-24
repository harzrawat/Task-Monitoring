# Authentication & Login System Documentation

## Overview
The Task Exchange Management System uses Google OAuth 2.0 for secure authentication. Users can sign in with their Google accounts, and the system automatically handles user registration, role assignment, and session management.

## Code Flow Diagram

```mermaid
graph TD
    A[Frontend: Login.jsx] --> B[Google OAuth Redirect]
    B --> C[Google OAuth Consent Screen]
    C --> D[User Authorization]
    D --> E[Backend: auth_routes.py]
    E --> F[auth_controller.py: auth_callback]
    F --> G[auth_service.py: process_google_auth_callback]
    G --> H{User Exists?}
    H -->|No| I[Create New User]
    H -->|Yes| J{User Status?}
    I --> K[Set 'pending' Flag]
    J -->|pending| L[Return Pending Status]
    J -->|suspend| M[Return Error]
    J -->|active| N{Has Department Roles?}
    K --> L
    L --> O[Frontend: Show Pending Message]
    M --> P[Frontend: Show Error]
    N -->|No| Q[Return No Department Error]
    N -->|Yes| R[Generate JWT Token]
    Q --> S[Frontend: Show No Department Message]
    R --> T[Return JWT Token]
    T --> U[Frontend: AuthContext]
    U --> V[Store Token & Fetch Profile]
    V --> W[Set User State]
    W --> X[Check User Flag & Department]
    X -->|Non-active| Y[Redirect to Login]
    X -->|Active, No Department| Z[Show No Department Assigned Screen]
    X -->|Active, Has Department| AA[Redirect to Dashboard]
```

## Frontend Implementation

### Updated Routing Logic
**File:** `frontend/src/routes/index.jsx`

<details>
<summary>Show/Hide Updated Routing Code</summary>

```jsx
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
```

</details>

### Login Page
**File:** `frontend/src/pages/Login.jsx`

<details>
<summary>Show/Hide Login Page Code</summary>

```jsx
// Login Page Component
const Login = () => {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle Google OAuth login
  const handleGoogleLogin = () => {
    setIsLoading(true);
    setError('');
    
    // Redirect to backend OAuth endpoint
    window.location.href = `${API_BASE_URL}/login/google`;
  };

  // Handle login callback
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const error = urlParams.get('error');
    const status = urlParams.get('status');

    if (token) {
      login(token);
    } else if (error) {
      setError(getErrorMessage(error));
    } else if (status === 'pending') {
      setError('Your account is pending approval. Please contact an administrator.');
    }
  }, []);

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <img src="/logo_black.svg" alt="Logo" className="login-logo" />
          <h1>Task Exchange Management</h1>
          <p>Sign in to access your dashboard</p>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <button
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="google-login-btn"
        >
          {isLoading ? (
            <LoadingSpinner size="small" />
          ) : (
            <>
              <GoogleIcon />
              Sign in with Google
            </>
          )}
        </button>

        <div className="login-footer">
          <p>By signing in, you agree to our terms of service</p>
        </div>
      </div>
    </div>
  );
};
```

</details>

### Auth Context
**File:** `frontend/src/context/AuthContext.jsx`

<details>
<summary>Show/Hide Auth Context Code</summary>

```jsx
// Auth Context for User Management
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [currentDepartment, setCurrentDepartment] = useState(null);
  const [currentRole, setCurrentRole] = useState(null);
  const [departmentRoles, setDepartmentRoles] = useState([]);

  // Utility function to get the highest priority role
  const getHighestPriorityRole = (roles) => {
    if (!roles || roles.length === 0) {
      return null;
    }
    
    // Define role priority (higher number = higher priority)
    const rolePriority = {
      'superadmin': 3,
      'admin': 2,
      'user': 1
    };
    
    // Sort roles by priority (highest first)
    const sortedRoles = roles.sort((a, b) => {
      const priorityA = rolePriority[a.role] || 0;
      const priorityB = rolePriority[b.role] || 0;
      return priorityB - priorityA;
    });
    
    return sortedRoles[0];
  };

  // Error handling for authentication
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const error = urlParams.get('error');

    if (error) {
      let errorMessage = 'Authentication failed';
      switch (error) {
        case 'domain_not_allowed':
          errorMessage = 'Please use a approved email address only';
          break;
        case 'user_info_failed':
          errorMessage = 'Failed to get user information from Google';
          break;
        case 'auth_failed':
          errorMessage = 'Google authentication failed';
          break;
        case 'account_suspended':
          errorMessage = 'Your account has been suspended. Please contact the administrator for assistance.';
          break;
        case 'account_pending':
          errorMessage = 'Your account is pending admin approval. Please wait for approval before logging in.';
          break;
        case 'account_inactive':
          errorMessage = 'Your account is inactive. Please contact the administrator for assistance.';
          break;
        case 'no_department_assigned':
          errorMessage = 'Your account is active but you have not been assigned to any department. Please contact an administrator.';
          break;
      }
      alert(errorMessage);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ 
      user, 
      setUser, 
      logout, 
      departmentRoles, 
      currentDepartment, 
      currentRole, 
      switchDepartment, 
      refreshDepartmentData 
    }}>
      {children}
    </AuthContext.Provider>
  );
};
```

</details>

## Backend Implementation

### Auth Routes
**File:** `app/routes/auth_routes.py`

<details>
<summary>Show/Hide Auth Routes Code</summary>

```python
# Auth Routes for OAuth
@auth_bp.route('/login/google')
def google_login():
    """Initiate Google OAuth login"""
    return google.authorize()

@auth_bp.route('/callback')
def auth_callback():
    """Handle OAuth callback"""
    try:
        result = AuthController.auth_callback()
        return result
    except Exception as e:
        logger.error(f"Auth callback error: {str(e)}")
        return redirect(f"{current_app.config.get('FRONTEND_URL')}?error=auth_failed")

@auth_bp.route('/profile')
@require_auth
def get_profile():
    """Get user profile"""
    try:
        profile = AuthController.get_user_profile(current_user)
        return jsonify(profile), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/logout')
@require_auth
def logout():
    """Logout user"""
    try:
        AuthController.logout(current_user)
        return jsonify({'message': 'Logged out successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
```

</details>

### Google Auth Setup
**File:** `app/utils/google_auth.py`

<details>
<summary>Show/Hide Google Auth Setup Code</summary>

```python
# Google OAuth Configuration
def create_google_blueprint():
    """Create Google OAuth blueprint"""
    google_bp = make_google_blueprint(
        client_id=os.getenv('GOOGLE_CLIENT_ID'),
        client_secret=os.getenv('GOOGLE_CLIENT_SECRET'),
        scope=[
            'openid', 
            'https://www.googleapis.com/auth/userinfo.email', 
            'https://www.googleapis.com/auth/userinfo.profile'
        ],
        redirect_to='auth.callback'
    )
    return google_bp

def get_google_user():
    """Get user info from Google"""
    try:
        resp = google.get('/oauth2/v2/userinfo')
        if resp.ok:
            return resp.json()
        else:
            raise Exception("Failed to get user info from Google")
    except Exception as e:
        logger.error(f"Error getting Google user info: {str(e)}")
        raise e
```

</details>

### Auth Controller
**File:** `app/controllers/auth_controller.py`

<details>
<summary>Show/Hide Auth Controller Code</summary>

```python
# Auth Controller for OAuth Processing
class AuthController:
    @staticmethod
    def auth_callback():
        """Handle OAuth callback from Google"""
        try:
            frontend_url = current_app.config.get('FRONTEND_URL')
            
            if not google.authorized:
                return redirect(f"{frontend_url}?error=auth_failed")
            
            user_info = get_google_user()
            result = AuthService.process_google_auth_callback(user_info)
            
            if result and "error" in result:
                redirect_url = f"{frontend_url}?error={result['error']}"
                return redirect(redirect_url)
            elif result and result.get("success"):
                redirect_url = f"{frontend_url}?token={result['token']}"
                return redirect(redirect_url)
            else:
                return redirect(f"{frontend_url}?error=unknown_error")
                
        except Exception as e:
            logger.error(f"Auth callback error: {str(e)}")
            return redirect(f"{frontend_url}?error=auth_failed")

    @staticmethod
    def get_user_profile(current_user):
        """Get user profile information"""
        try:
            profile = AuthService.get_user_profile(current_user)
            return profile
        except Exception as e:
            logger.error(f"Error getting user profile: {str(e)}")
            raise e

    @staticmethod
    def logout(current_user):
        """Handle user logout"""
        try:
            AuthService.logout(current_user)
            return {'message': 'Logged out successfully'}
        except Exception as e:
            logger.error(f"Logout error: {str(e)}")
            raise e
```

</details>

### Auth Service
**File:** `app/services/auth_service.py`

<details>
<summary>Show/Hide Auth Service Code</summary>

```python
# Auth Service for OAuth Processing
class AuthService:
    @staticmethod
    def process_google_auth_callback(user_info):
        """Process Google OAuth callback and handle user authentication"""
        try:
            email = user_info["email"]
            name = user_info["name"]
            
            existing_user = UserModel.get_user_by_email(email)
            
            if existing_user:
                user_flag = existing_user.get("flag")
                
                if user_flag == "active":
                    # Get user roles and departments
                    all_member_info = DepartmentMemberModel.get_user_roles(email)
                    
                    # Check if user has any department roles assigned
                    if not all_member_info:
                        return {"error": "no_department_assigned"}
                    
                    role, department = AuthService.get_highest_priority_role(all_member_info)
                    
                    # Generate JWT token
                    token = create_token({
                        'email': email,
                        'name': name,
                        'role': role,
                        'department': department
                    })
                    
                    return {
                        "success": True,
                        "token": token,
                        "user": {
                            'email': email,
                            'name': name,
                            'role': role,
                            'department': department
                        }
                    }
                    
                elif user_flag == "pending":
                    return {
                        "success": False,
                        "error": "account_pending",
                        "message": "Account pending approval"
                    }
                    
                elif user_flag == "suspend":
                    return {
                        "success": False,
                        "error": "account_suspended",
                        "message": "Account suspended"
                    }
            else:
                # Create new user with pending status
                new_user = {
                    'email': email,
                    'name': name,
                    'flag': 'pending',
                    'created_at': datetime.utcnow()
                }
                
                UserModel.create_user(new_user)
                
                return {
                    "success": False,
                    "error": "account_pending",
                    "message": "Account created and pending approval"
                }
                
        except Exception as e:
            logger.error(f"Error processing Google auth callback: {str(e)}")
            return {
                "success": False,
                "error": "auth_failed",
                "message": "Authentication failed"
            }

    @staticmethod
    def get_highest_priority_role(member_info):
        """Get highest priority role from user's department memberships"""
        try:
            if not member_info:
                return 'user', None
            
            # Role priority: superadmin > admin > user
            role_priority = {'superadmin': 3, 'admin': 2, 'user': 1}
            
            highest_role = 'user'
            highest_department = None
            highest_priority = 0
            
            for member in member_info:
                role = member.get('role', 'user')
                priority = role_priority.get(role, 0)
                
                if priority > highest_priority:
                    highest_priority = priority
                    highest_role = role
                    highest_department = member.get('department')
            
            return highest_role, highest_department
            
        except Exception as e:
            logger.error(f"Error getting highest priority role: {str(e)}")
            return 'user', None

    @staticmethod
    def get_user_profile(current_user):
        """Get user profile information"""
        try:
            user = UserModel.get_user_by_email(current_user['email'])
            if not user:
                raise ValueError("User not found")
            
            # Get department memberships
            member_info = DepartmentMemberModel.get_user_roles(current_user['email'])
            
            profile = {
                'email': user['email'],
                'name': user['name'],
                'role': current_user.get('role', 'user'),
                'department': current_user.get('department'),
                'flag': user.get('flag', 'pending'),
                'created_at': user.get('created_at'),
                'departments': member_info
            }
            
            return profile
            
        except Exception as e:
            logger.error(f"Error getting user profile: {str(e)}")
            raise e

    @staticmethod
    def logout(current_user):
        """Handle user logout"""
        try:
            # Log logout event
            logger.info(f"User {current_user['email']} logged out")
            
            # Additional cleanup can be added here
            # e.g., invalidate tokens, clear sessions, etc.
            
            return {'message': 'Logged out successfully'}
            
        except Exception as e:
            logger.error(f"Error during logout: {str(e)}")
            raise e
```

</details>

## Database Schema

### Users Collection
```javascript
{
  "_id": ObjectId,
  "email": "harsh@example.com",
  "name": "Harsh Rawat",
  "flag": "active", // "pending", "active", "suspend"
  "created_at": "2023-12-01T10:00:00Z",
  "updated_at": "2023-12-01T15:30:00Z",
}
```

### Department Members Collection
```javascript
{
  "_id": ObjectId,
  "user_email": "user@example.com",
  "department": "department_id",
  "role": "admin", // "user", "admin", "superadmin"
}
```

## Error Handling

### Common Error Scenarios

<details>
<summary>Show/Hide Error Handling</summary>

#### 1. Authentication Failed
```javascript
{
  "error": "auth_failed",
  "message": "Authentication failed"
}
```

#### 2. Account Pending
```javascript
{
  "error": "account_pending",
  "message": "Account pending approval"
}
```

#### 3. Account Suspended
```javascript
{
  "error": "account_suspended",
  "message": "Account suspended"
}
```

#### 4. No Department Assigned
```javascript
{
  "error": "no_department_assigned",
  "message": "Your account is active but you have not been assigned to any department. Please contact an administrator."
}
```

#### 5. Invalid Token
```javascript
{
  "error": "invalid_token",
  "message": "Invalid or expired token"
}
```

</details>


## Key Features

### Role Hierarchy
- **Superadmin**: Highest priority, can access all departments
- **Admin**: Department-specific admin privileges
- **User**: Basic task management permissions

### User States
- **pending**: New user awaiting admin approval
- **active**: Approved user with full access (requires department assignment)
- **suspend**: Suspended user with no access but their record is present in database for reactivating them again

### Department Assignment Requirements
- **Active users must have at least one department role assigned**
- Users without department roles cannot access the system
- The "No Department Assigned" message only appears for active users
- Non-active users are redirected to login with appropriate error messages

### Security Features
- JWT token-based authentication
- Google OAuth 2.0 integration
- Role-based access control
- Automatic session management
- Secure token storage in localStorage
- Department assignment validation

## Environment Variables Required

```bash
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
APPROVED_DOMAIN=your_company_domain.com
FRONTEND_URL=https://your-frontend-domain.com
```