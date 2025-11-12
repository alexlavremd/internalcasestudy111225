/**
 * Configuration management with validation
 */

import * as dotenv from 'dotenv';
import { ApiConfig } from '../types/api';

// Load environment variables
dotenv.config();

export interface AppConfig {
  engagedMd: ApiConfig;
  logLevel: string;
}

/**
 * Validates that required environment variables are present
 */
function validateConfig(): void {
  const required = ['ENGAGEDMD_API_URL', 'ENGAGEDMD_API_KEY'];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
      'Please copy env.example to .env and configure the required values.'
    );
  }
}

/**
 * Retrieves a configuration value with a default fallback
 */
function getConfigValue<T>(key: string, defaultValue: T, parser?: (val: string) => T): T {
  const value = process.env[key];
  if (!value) {
    return defaultValue;
  }
  return parser ? parser(value) : (value as unknown as T);
}

/**
 * Main configuration object
 */
export function loadConfig(): AppConfig {
  validateConfig();

  return {
    engagedMd: {
      baseUrl: process.env.ENGAGEDMD_API_URL!,
      apiKey: process.env.ENGAGEDMD_API_KEY!,
      timeout: getConfigValue('REQUEST_TIMEOUT_MS', 30000, parseInt),
      retryAttempts: getConfigValue('RETRY_ATTEMPTS', 3, parseInt),
      retryDelay: getConfigValue('RETRY_DELAY_MS', 1000, parseInt),
    },
    logLevel: getConfigValue('LOG_LEVEL', 'info'),
  };
}

/**
 * Singleton config instance
 */
let configInstance: AppConfig | null = null;

export function getConfig(): AppConfig {
  if (!configInstance) {
    configInstance = loadConfig();
  }
  return configInstance;
}

