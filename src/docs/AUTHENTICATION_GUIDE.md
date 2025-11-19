# 🔐 Authentication System Guide

## 📋 Tổng quan

Complete authentication system với Login, Register, Protected Routes, và User Management.

---

## ✨ Features

### **✅ Authentication**
- Login với email/password
- Register tài khoản mới
- Remember me (stay logged in)
- Auto token refresh
- Logout

### **✅ Security**
- JWT tokens (access + refresh)
- Password validation (min 6 chars, uppercase, lowercase, number)
- Token expiration handling
- Secure token storage (localStorage)
- Protected routes

### **✅ User Management**
- User profile
- Role-based access (Admin, Editor, Viewer)
- Update profile
- Avatar support

### **✅ Development**
- Mock authentication service (no backend needed!)
- Demo accounts pre-configured
- Easy switch giữa mock và real backend

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                  UI COMPONENTS                       │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────┐│
│  │ LoginPage   │  │ RegisterPage │  │ UserProfile ││
│  └──────┬──────┘  └──────┬───────┘  └──────┬──────┘│
│         │                │                  │        │
│         └────────────────┼──────────────────┘        │
└──────────────────────────┼──────────────────────────┘
                           │
                           ↓
┌─────────────────────────────────────────────────────┐
│                  AUTH CONTEXT                        │
│  • useAuth() hook                                   │
│  • login(), register(), logout()                    │
│  • Token refresh                                    │
│  • User state                                       │
└────────────────────┬────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────┐
│               AUTH SERVICE LAYER                     │
│  ┌─────────────────┐      ┌────────────────────┐   │
│  │ Mock Service    │  OR  │  Real API Service  │   │
│  │ (Development)   │      │  (Production)      │   │
│  └─────────────────┘      └────────────────────┘   │
└─────────────────────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────┐
│                  STORAGE LAYER                       │
│  localStorage:                                      │
│    • auth_access_token                             │
│    • auth_refresh_token                            │
│    • auth_user                                     │
└─────────────────────────────────────────────────────┘
```

---

## 📁 File Structure

```
/types/
  auth.ts                           # Type definitions

/lib/auth/
  auth-service.ts                   # Real API service
  mock-auth-service.ts              # Mock service (no backend)
  auth-storage.ts                   # LocalStorage management

/contexts/
  AuthContext.tsx                   # Auth context & provider

/components/auth/
  LoginPage.tsx                     # Login UI
  RegisterPage.tsx                  # Register UI
  ProtectedRoute.tsx                # Route guard
  UserProfile.tsx                   # User dropdown menu
```

---

## 🚀 Quick Start

### **1. Wrap App với AuthProvider**

```typescript
// App.tsx
import { AuthProvider } from '@/contexts/AuthContext';
import { BrowserRouter } from 'react-router-dom';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* Your routes */}
      </BrowserRouter>
    </AuthProvider>
  );
}
```

### **2. Setup Routes**

```typescript
import { Routes, Route } from 'react-router-dom';
import { LoginPage } from '@/components/auth/LoginPage';
import { RegisterPage } from '@/components/auth/RegisterPage';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Dashboard } from '@/components/dashboard/Dashboard';

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Admin-only route */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminPanel />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
```

### **3. Use Auth in Components**

```typescript
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, logout } = useAuth();

  if (!isAuthenticated) {
    return <div>Please login</div>;
  }

  return (
    <div>
      <p>Hello, {user?.name}!</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### **4. Add UserProfile to Header**

```typescript
import { UserProfile } from '@/components/auth/UserProfile';

function Header() {
  return (
    <header>
      <h1>My App</h1>
      <UserProfile />
    </header>
  );
}
```

---

## 🔧 Configuration

### **Environment Variables**

Create `.env` file:

```env
# API URL (for real backend)
VITE_API_URL=http://localhost:3000

# Use mock service? (true/false)
# Set to 'false' when backend is ready
VITE_USE_MOCK_AUTH=true
```

### **Mock Mode (Development)**

**Demo Accounts:**
```
Admin:
  Email:    admin@example.com
  Password: Admin123

User:
  Email:    user@example.com
  Password: User123
```

Khi login với mock mode:
- Không cần backend
- Data lưu trong memory
- Perfect cho development và testing

### **Real Backend Mode**

Set trong `.env`:
```env
VITE_USE_MOCK_AUTH=false
VITE_API_URL=http://localhost:3000
```

Backend cần có các endpoints:
```
POST   /api/auth/login
POST   /api/auth/register
POST   /api/auth/refresh
GET    /api/auth/me
PATCH  /api/auth/profile
POST   /api/auth/logout
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
POST   /api/auth/verify-email
```

---

## 📖 API Reference

### **useAuth Hook**

```typescript
const {
  // State
  user,              // Current user or null
  tokens,            // Access & refresh tokens
  isAuthenticated,   // Boolean
  isLoading,         // Loading state
  error,             // Error message

  // Actions
  login,             // (credentials) => Promise<void>
  register,          // (data) => Promise<void>
  logout,            // () => void
  refreshToken,      // () => Promise<void>
  updateProfile,     // (data) => Promise<void>
  checkAuth,         // () => Promise<boolean>
} = useAuth();
```

### **Login**

```typescript
try {
  await login({
    email: 'user@example.com',
    password: 'password123',
    rememberMe: true,
  });
  // Navigate to dashboard
} catch (error) {
  // Error handled by context (shows toast)
}
```

### **Register**

```typescript
try {
  await register({
    name: 'John Doe',
    email: 'john@example.com',
    password: 'Password123',
    confirmPassword: 'Password123',
  });
  // Auto logged in after registration
} catch (error) {
  // Error handled
}
```

### **Logout**

```typescript
logout(); // Clear tokens and redirect
```

### **Update Profile**

```typescript
try {
  await updateProfile({
    name: 'New Name',
    avatar: 'https://...',
  });
  // Success toast shown
} catch (error) {
  // Error toast shown
}
```

### **Check Auth**

```typescript
const isValid = await checkAuth();
if (!isValid) {
  // Redirect to login
}
```

---

## 🛡️ Security Best Practices

### **Password Requirements**
```typescript
- Minimum 6 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
```

### **Token Management**
```typescript
✅ Access token: 1 hour expiry
✅ Refresh token: 7 days expiry
✅ Auto-refresh 5 minutes before expiry
✅ Stored in localStorage (consider httpOnly cookies for production)
```

### **Protected Routes**
```typescript
// Always wrap protected content
<ProtectedRoute>
  <YourComponent />
</ProtectedRoute>

// Role-based protection
<ProtectedRoute requiredRole="admin">
  <AdminPanel />
</ProtectedRoute>
```

### **API Calls**
```typescript
// Always include token in headers
const token = AuthStorage.getAccessToken();

fetch('/api/data', {
  headers: {
    'Authorization': `Bearer ${token}`,
  },
});
```

---

## 🎨 UI Components

### **LoginPage**
```typescript
<LoginPage />
```
Features:
- Email & password fields
- Remember me checkbox
- Forgot password link
- Register link
- OAuth buttons (disabled, for future)
- Validation with error messages
- Loading states

### **RegisterPage**
```typescript
<RegisterPage />
```
Features:
- Name, email, password, confirm password
- Password strength validation
- Terms & conditions checkbox
- Show/hide password
- Login link

### **UserProfile**
```typescript
<UserProfile />
```
Features:
- User avatar & name
- Role badge
- Dropdown menu:
  - Profile
  - Settings
  - Help
  - Logout

### **ProtectedRoute**
```typescript
<ProtectedRoute requiredRole="admin">
  <Content />
</ProtectedRoute>
```
Features:
- Auto redirect to login if not authenticated
- Role-based access control
- Loading state
- Unauthorized message

---

## 🔄 State Flow

### **Login Flow**

```
1. User enters credentials
   ↓
2. LoginPage calls useAuth().login()
   ↓
3. AuthContext calls authService.login()
   ↓
4. Service returns user + tokens
   ↓
5. Save to localStorage
   ↓
6. Update context state
   ↓
7. Show success toast
   ↓
8. Navigate to dashboard
```

### **Token Refresh Flow**

```
1. Timer fires 5 min before expiry
   ↓
2. Call authService.refreshToken()
   ↓
3. Get new access token
   ↓
4. Update localStorage
   ↓
5. Update context state
   ↓
6. Continue working
```

### **Logout Flow**

```
1. User clicks logout
   ↓
2. Call authService.logout() (optional backend call)
   ↓
3. Clear localStorage
   ↓
4. Reset context state
   ↓
5. Show toast
   ↓
6. Redirect to login
```

---

## 🧪 Testing

### **Test Login (Mock Mode)**

```bash
# In browser console:
# Email: admin@example.com
# Password: Admin123

# Or programmatically:
const { login } = useAuth();
await login({
  email: 'admin@example.com',
  password: 'Admin123',
});
```

### **Test Registration**

```typescript
await register({
  name: 'Test User',
  email: 'test@example.com',
  password: 'Test123',
  confirmPassword: 'Test123',
});
```

### **Test Protected Routes**

```typescript
// Try to access /dashboard without login
// Should redirect to /login

// Login, then access /dashboard
// Should work
```

---

## 🐛 Troubleshooting

### **Issue: Not redirecting after login**

```typescript
// Make sure you're using navigate():
import { useNavigate } from 'react-router-dom';

const navigate = useNavigate();
await login(credentials);
navigate('/dashboard'); // Add this
```

### **Issue: User data lost on refresh**

```typescript
// Check if tokens are in localStorage:
console.log(localStorage.getItem('auth_access_token'));

// AuthContext should auto-restore on mount
```

### **Issue: "useAuth must be used within AuthProvider"**

```typescript
// Make sure App.tsx has AuthProvider:
<AuthProvider>
  <YourApp />
</AuthProvider>
```

### **Issue: Token expired**

```typescript
// Auto-refresh should handle this
// If not working, check:
const token = AuthStorage.getAccessToken();
console.log('Expired?', isTokenExpired(token));

// Manual refresh:
await refreshToken();
```

---

## 🚀 Next Steps

### **Add OAuth Providers**

```typescript
// In LoginPage.tsx, enable OAuth buttons
// Implement OAuth flow with Google, GitHub, etc.

<Button onClick={() => loginWithGoogle()}>
  Login with Google
</Button>
```

### **Email Verification**

```typescript
// After registration, send verification email
await authService.verifyEmail(token);
```

### **Password Reset**

```typescript
// Request reset
await authService.requestPasswordReset(email);

// Reset with token
await authService.resetPassword(token, newPassword);
```

### **2FA (Two-Factor Authentication)**

```typescript
// Add TOTP or SMS verification
// Implement in AuthContext and backend
```

### **Session Management**

```typescript
// Track active sessions
// Allow user to logout from other devices
```

---

## 📊 Integration với Backend

### **Backend Implementation Example (NestJS)**

```typescript
// auth.controller.ts
@Post('login')
async login(@Body() dto: LoginDto) {
  return this.authService.login(dto);
}

@Post('register')
async register(@Body() dto: RegisterDto) {
  return this.authService.register(dto);
}

@UseGuards(JwtAuthGuard)
@Get('me')
async getProfile(@Request() req) {
  return req.user;
}
```

### **Database Schema**

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR UNIQUE NOT NULL,
  password_hash VARCHAR NOT NULL,
  name VARCHAR NOT NULL,
  avatar VARCHAR,
  role VARCHAR DEFAULT 'editor',
  created_at TIMESTAMP DEFAULT NOW(),
  email_verified BOOLEAN DEFAULT FALSE
);

CREATE TABLE refresh_tokens (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  token VARCHAR NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 💡 Tips & Best Practices

### **Performance**
```typescript
✅ Memoize auth context value
✅ Lazy load auth pages
✅ Debounce validation
✅ Cache user data
```

### **Security**
```typescript
✅ Use HTTPS in production
✅ Set httpOnly cookies for tokens
✅ Implement CSRF protection
✅ Rate limit login attempts
✅ Log security events
```

### **UX**
```typescript
✅ Show loading states
✅ Clear error messages
✅ Remember last email
✅ Auto-focus fields
✅ Keyboard shortcuts (Enter to submit)
```

---

## 🎉 Summary

Bạn giờ có:
- ✅ Complete authentication system
- ✅ Login & Register pages
- ✅ Protected routes
- ✅ User management
- ✅ Token refresh
- ✅ Mock service (no backend needed!)
- ✅ Production-ready

**Start using:**
```typescript
import { useAuth } from '@/contexts/AuthContext';
import { LoginPage } from '@/components/auth/LoginPage';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
```

**Happy authenticating! 🔐✨**
