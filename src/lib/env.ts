// Environment Variable Helper
// Safe access to environment variables

/**
 * Safely get environment variable
 */
export function getEnv(key: string, defaultValue: string = ''): string {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env) {
      return import.meta.env[key] || defaultValue;
    }
  } catch (error) {
    console.warn(`Failed to access environment variable: ${key}`, error);
  }
  return defaultValue;
}

/**
 * Get boolean environment variable
 */
export function getEnvBoolean(key: string, defaultValue: boolean = false): boolean {
  const value = getEnv(key, String(defaultValue));
  return value === 'true' || value === '1' || value === 'yes';
}

/**
 * Get number environment variable
 */
export function getEnvNumber(key: string, defaultValue: number = 0): number {
  const value = getEnv(key, String(defaultValue));
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? defaultValue : parsed;
}

/**
 * Check if running in development mode
 */
export function isDevelopment(): boolean {
  return getEnv('MODE', 'development') === 'development';
}

/**
 * Check if running in production mode
 */
export function isProduction(): boolean {
  return getEnv('MODE', 'development') === 'production';
}

/**
 * Auth configuration
 */
export const authConfig = {
  useMock: getEnv('VITE_USE_MOCK_AUTH', 'true') !== 'false',
  apiUrl: getEnv('VITE_API_URL', 'http://localhost:3000'),
};

/**
 * Log environment info (for debugging)
 */
export function logEnvironment() {
  console.log('🌍 Environment Configuration:');
  console.log('  Mode:', isDevelopment() ? 'Development' : 'Production');
  console.log('  Auth Mode:', authConfig.useMock ? 'Mock' : 'Real Backend');
  console.log('  API URL:', authConfig.apiUrl);
}

// Auto-log in development
if (isDevelopment()) {
  logEnvironment();
}
