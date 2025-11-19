// Authentication Service - API calls

import type { 
  LoginCredentials, 
  RegisterData, 
  LoginResponse, 
  RegisterResponse,
  RefreshTokenResponse,
  User 
} from '@/types/auth';
import { mockAuthService } from './mock-auth-service';
import { authConfig } from '@/lib/env';

const API_URL = authConfig.apiUrl;
const USE_MOCK = authConfig.useMock;

class AuthService {
  /**
   * Login user
   */
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    if (USE_MOCK) {
      return mockAuthService.login(credentials);
    }

    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Login failed');
    }

    return response.json();
  }

  /**
   * Register new user
   */
  async register(data: RegisterData): Promise<RegisterResponse> {
    if (USE_MOCK) {
      return mockAuthService.register(data);
    }

    const response = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Registration failed');
    }

    return response.json();
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<RefreshTokenResponse> {
    if (USE_MOCK) {
      return mockAuthService.refreshToken(refreshToken);
    }

    const response = await fetch(`${API_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      throw new Error('Token refresh failed');
    }

    return response.json();
  }

  /**
   * Get current user info
   */
  async getCurrentUser(accessToken: string): Promise<User> {
    if (USE_MOCK) {
      return mockAuthService.getCurrentUser(accessToken);
    }

    const response = await fetch(`${API_URL}/api/auth/me`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to get user info');
    }

    return response.json();
  }

  /**
   * Update user profile
   */
  async updateProfile(
    accessToken: string, 
    data: Partial<User>
  ): Promise<User> {
    if (USE_MOCK) {
      return mockAuthService.updateProfile(accessToken, data);
    }

    const response = await fetch(`${API_URL}/api/auth/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Profile update failed');
    }

    return response.json();
  }

  /**
   * Logout (optional backend call)
   */
  async logout(refreshToken: string): Promise<void> {
    if (USE_MOCK) {
      return mockAuthService.logout(refreshToken);
    }

    try {
      await fetch(`${API_URL}/api/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });
    } catch (error) {
      // Logout anyway even if backend call fails
      console.error('Logout backend call failed:', error);
    }
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(email: string): Promise<void> {
    if (USE_MOCK) {
      return mockAuthService.requestPasswordReset(email);
    }

    const response = await fetch(`${API_URL}/api/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Password reset request failed');
    }
  }

  /**
   * Reset password with token
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    if (USE_MOCK) {
      return mockAuthService.resetPassword(token, newPassword);
    }

    const response = await fetch(`${API_URL}/api/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token, password: newPassword }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Password reset failed');
    }
  }

  /**
   * Verify email with token
   */
  async verifyEmail(token: string): Promise<void> {
    if (USE_MOCK) {
      return mockAuthService.verifyEmail(token);
    }

    const response = await fetch(`${API_URL}/api/auth/verify-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Email verification failed');
    }
  }
}

export const authService = new AuthService();

// Log which mode is being used
if (USE_MOCK) {
  console.log('🔧 Auth Service: Using MOCK mode (for development)');
  console.log('📝 Demo accounts:');
  console.log('   Admin: admin@example.com / Admin123');
  console.log('   User:  user@example.com / User123');
} else {
  console.log('🚀 Auth Service: Using REAL backend at', API_URL);
}