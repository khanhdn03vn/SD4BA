// Authentication Context

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { 
  AuthContextType, 
  AuthState, 
  LoginCredentials, 
  RegisterData, 
  User 
} from '@/types/auth';
import { authService } from '@/lib/auth/auth-service';
import { AuthStorage, isTokenExpired } from '@/lib/auth/auth-storage';
import { toast } from 'sonner@2.0.3';

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    tokens: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  /**
   * Initialize auth state from localStorage
   */
  useEffect(() => {
    const initAuth = async () => {
      const accessToken = AuthStorage.getAccessToken();
      const refreshToken = AuthStorage.getRefreshToken();
      const user = AuthStorage.getUser();

      if (!accessToken || !refreshToken || !user) {
        setState(prev => ({ ...prev, isLoading: false }));
        return;
      }

      // Check if access token is expired
      if (isTokenExpired(accessToken)) {
        // Try to refresh
        try {
          await refreshTokenFn();
        } catch {
          // Refresh failed, logout
          logout();
        }
      } else {
        // Token valid, restore session
        setState({
          user,
          tokens: { 
            accessToken, 
            refreshToken,
            expiresIn: 3600 // default
          },
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
      }
    };

    initAuth();
  }, []);

  /**
   * Setup token refresh timer
   */
  useEffect(() => {
    if (!state.tokens?.accessToken) return;

    // Refresh token 5 minutes before expiry
    const refreshTime = (state.tokens.expiresIn - 300) * 1000;
    const timer = setTimeout(() => {
      refreshTokenFn();
    }, refreshTime);

    return () => clearTimeout(timer);
  }, [state.tokens]);

  /**
   * Login
   */
  const login = useCallback(async (credentials: LoginCredentials) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      const response = await authService.login(credentials);

      // Save to localStorage
      AuthStorage.saveTokens(response.tokens);
      AuthStorage.saveUser(response.user);

      setState({
        user: response.user,
        tokens: response.tokens,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      toast.success(`Xin chào, ${response.user.name}! 👋`);
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error.message,
      }));
      toast.error(error.message || 'Đăng nhập thất bại');
      throw error;
    }
  }, []);

  /**
   * Register
   */
  const register = useCallback(async (data: RegisterData) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      const response = await authService.register(data);

      // Save to localStorage
      AuthStorage.saveTokens(response.tokens);
      AuthStorage.saveUser(response.user);

      setState({
        user: response.user,
        tokens: response.tokens,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      toast.success('Đăng ký thành công! 🎉');
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error.message,
      }));
      toast.error(error.message || 'Đăng ký thất bại');
      throw error;
    }
  }, []);

  /**
   * Logout
   */
  const logout = useCallback(async () => {
    const refreshToken = AuthStorage.getRefreshToken();
    
    if (refreshToken) {
      try {
        await authService.logout(refreshToken);
      } catch {
        // Ignore errors on logout
      }
    }

    AuthStorage.clear();

    setState({
      user: null,
      tokens: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });

    toast.info('Đã đăng xuất');
  }, []);

  /**
   * Refresh token
   */
  const refreshTokenFn = useCallback(async () => {
    const refreshToken = AuthStorage.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token');
    }

    try {
      const response = await authService.refreshToken(refreshToken);
      
      // Update access token
      AuthStorage.updateAccessToken(response.accessToken);

      setState(prev => ({
        ...prev,
        tokens: prev.tokens ? {
          ...prev.tokens,
          accessToken: response.accessToken,
          expiresIn: response.expiresIn,
        } : null,
      }));
    } catch (error) {
      // Refresh failed, logout
      logout();
      throw error;
    }
  }, [logout]);

  /**
   * Update profile
   */
  const updateProfile = useCallback(async (data: Partial<User>) => {
    if (!state.tokens?.accessToken) {
      throw new Error('Not authenticated');
    }

    try {
      const updatedUser = await authService.updateProfile(
        state.tokens.accessToken,
        data
      );

      AuthStorage.saveUser(updatedUser);

      setState(prev => ({
        ...prev,
        user: updatedUser,
      }));

      toast.success('Cập nhật profile thành công');
    } catch (error: any) {
      toast.error(error.message || 'Cập nhật profile thất bại');
      throw error;
    }
  }, [state.tokens]);

  /**
   * Check authentication status
   */
  const checkAuth = useCallback(async (): Promise<boolean> => {
    const accessToken = AuthStorage.getAccessToken();
    if (!accessToken) return false;

    if (isTokenExpired(accessToken)) {
      try {
        await refreshTokenFn();
        return true;
      } catch {
        return false;
      }
    }

    return true;
  }, [refreshTokenFn]);

  const value: AuthContextType = {
    ...state,
    login,
    register,
    logout,
    refreshToken: refreshTokenFn,
    updateProfile,
    checkAuth,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook to use auth context
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
