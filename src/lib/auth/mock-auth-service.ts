// Mock Authentication Service - For development/testing without backend

import type { 
  LoginCredentials, 
  RegisterData, 
  LoginResponse, 
  RegisterResponse,
  RefreshTokenResponse,
  User 
} from '@/types/auth';

// Simulated delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock user database (in-memory)
const mockUsers: Map<string, User & { password: string }> = new Map([
  [
    'admin@example.com',
    {
      id: '1',
      email: 'admin@example.com',
      name: 'Admin User',
      password: 'Admin123',
      role: 'admin',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin',
      createdAt: new Date().toISOString(),
    },
  ],
  [
    'user@example.com',
    {
      id: '2',
      email: 'user@example.com',
      name: 'Demo User',
      password: 'User123',
      role: 'editor',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=User',
      createdAt: new Date().toISOString(),
    },
  ],
]);

/**
 * Generate mock JWT token
 */
function generateMockToken(userId: string): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({
    sub: userId,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour
  }));
  const signature = btoa('mock-signature');
  return `${header}.${payload}.${signature}`;
}

export class MockAuthService {
  /**
   * Mock login
   */
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    await delay(800); // Simulate network delay

    const user = mockUsers.get(credentials.email);

    if (!user) {
      throw new Error('Email không tồn tại');
    }

    if (user.password !== credentials.password) {
      throw new Error('Password không đúng');
    }

    const { password, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      tokens: {
        accessToken: generateMockToken(user.id),
        refreshToken: generateMockToken(user.id),
        expiresIn: 3600,
      },
    };
  }

  /**
   * Mock register
   */
  async register(data: RegisterData): Promise<RegisterResponse> {
    await delay(1000);

    // Check if email exists
    if (mockUsers.has(data.email)) {
      throw new Error('Email đã được sử dụng');
    }

    // Create new user
    const newUser: User & { password: string } = {
      id: String(mockUsers.size + 1),
      email: data.email,
      name: data.name,
      password: data.password,
      role: 'editor',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.name}`,
      createdAt: new Date().toISOString(),
    };

    mockUsers.set(data.email, newUser);

    const { password, ...userWithoutPassword } = newUser;

    return {
      user: userWithoutPassword,
      tokens: {
        accessToken: generateMockToken(newUser.id),
        refreshToken: generateMockToken(newUser.id),
        expiresIn: 3600,
      },
      message: 'Đăng ký thành công!',
    };
  }

  /**
   * Mock refresh token
   */
  async refreshToken(refreshToken: string): Promise<RefreshTokenResponse> {
    await delay(300);

    // In real implementation, verify refresh token
    // For mock, just return new token
    return {
      accessToken: generateMockToken('mock-user-id'),
      expiresIn: 3600,
    };
  }

  /**
   * Mock get current user
   */
  async getCurrentUser(accessToken: string): Promise<User> {
    await delay(300);

    // In real implementation, decode token and fetch user
    // For mock, return first user
    const firstUser = Array.from(mockUsers.values())[0];
    if (!firstUser) {
      throw new Error('User not found');
    }

    const { password, ...userWithoutPassword } = firstUser;
    return userWithoutPassword;
  }

  /**
   * Mock update profile
   */
  async updateProfile(
    accessToken: string,
    data: Partial<User>
  ): Promise<User> {
    await delay(500);

    // For mock, update first user
    const firstUser = Array.from(mockUsers.values())[0];
    if (!firstUser) {
      throw new Error('User not found');
    }

    // Update user data
    Object.assign(firstUser, data);

    const { password, ...userWithoutPassword } = firstUser;
    return userWithoutPassword;
  }

  /**
   * Mock logout
   */
  async logout(refreshToken: string): Promise<void> {
    await delay(200);
    // Nothing to do for mock
  }

  /**
   * Mock password reset request
   */
  async requestPasswordReset(email: string): Promise<void> {
    await delay(800);

    if (!mockUsers.has(email)) {
      throw new Error('Email không tồn tại');
    }

    console.log('📧 Mock: Password reset email sent to', email);
  }

  /**
   * Mock password reset
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    await delay(800);
    console.log('✅ Mock: Password reset successful');
  }

  /**
   * Mock email verification
   */
  async verifyEmail(token: string): Promise<void> {
    await delay(500);
    console.log('✅ Mock: Email verified');
  }
}

export const mockAuthService = new MockAuthService();

/**
 * Get appropriate service based on environment
 */
export function getAuthService() {
  // Safe environment variable access
  const getEnvVar = (key: string, defaultValue: string = ''): string => {
    if (typeof import.meta !== 'undefined' && import.meta.env) {
      return import.meta.env[key] || defaultValue;
    }
    return defaultValue;
  };

  const useMock = getEnvVar('VITE_USE_MOCK_AUTH', 'true') !== 'false';
  
  if (useMock) {
    console.log('🔧 Using Mock Auth Service');
    return mockAuthService;
  }

  // Import real service
  // return authService; // from auth-service.ts
  
  // For now, always use mock
  console.log('🔧 Using Mock Auth Service (default)');
  return mockAuthService;
}