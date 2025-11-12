/**
 * Base API Client with authentication, retry logic, and error handling
 * This class serves as the foundation for all integration clients
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { ApiConfig, ApiResponse } from '../types/api';
import { logger } from '../utils/logger';
import {
  ApiClientError,
  AuthenticationError,
  RateLimitError,
  ValidationError,
  NotFoundError,
} from '../utils/errors';

export abstract class BaseApiClient {
  protected client: AxiosInstance;
  protected config: ApiConfig;

  constructor(config: ApiConfig) {
    this.config = config;
    this.client = this.createAxiosInstance();
    this.setupInterceptors();
  }

  /**
   * Creates the Axios instance with base configuration
   */
  private createAxiosInstance(): AxiosInstance {
    return axios.create({
      baseURL: this.config.baseUrl,
      timeout: this.config.timeout,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });
  }

  /**
   * Sets up request and response interceptors
   */
  private setupInterceptors(): void {
    // Request interceptor for authentication
    this.client.interceptors.request.use(
      (config) => {
        // Add authentication header
        config.headers.Authorization = `Bearer ${this.config.apiKey}`;
        
        logger.debug(`Request: ${config.method?.toUpperCase()} ${config.url}`, {
          params: config.params,
          data: config.data,
        });
        
        return config;
      },
      (error) => {
        logger.error('Request interceptor error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor for logging and error handling
    this.client.interceptors.response.use(
      (response) => {
        logger.debug(`Response: ${response.status} ${response.config.url}`, {
          data: response.data,
        });
        return response;
      },
      (error) => {
        return Promise.reject(this.handleError(error));
      }
    );
  }

  /**
   * Handles and transforms errors into appropriate error types
   */
  private handleError(error: AxiosError): Error {
    if (error.response) {
      const { status, data } = error.response;
      const message = this.extractErrorMessage(data);

      logger.error(`API Error: ${status} - ${message}`, {
        url: error.config?.url,
        method: error.config?.method,
        data: data,
      });

      switch (status) {
        case 401:
        case 403:
          return new AuthenticationError(message, data);
        case 404:
          return new NotFoundError(message, data);
        case 400:
        case 422:
          return new ValidationError(message, data);
        case 429:
          return new RateLimitError(message, data);
        default:
          return new ApiClientError(message, status, 'API_ERROR', data);
      }
    } else if (error.request) {
      logger.error('No response received:', error.message);
      return new ApiClientError(
        'No response received from server',
        undefined,
        'NO_RESPONSE',
        error.message
      );
    } else {
      logger.error('Request setup error:', error.message);
      return new ApiClientError(
        'Error setting up request',
        undefined,
        'REQUEST_SETUP_ERROR',
        error.message
      );
    }
  }

  /**
   * Extracts error message from various response formats
   */
  private extractErrorMessage(data: unknown): string {
    if (typeof data === 'string') {
      return data;
    }
    if (data && typeof data === 'object') {
      const errorData = data as Record<string, unknown>;
      return (
        (errorData.message as string) ||
        (errorData.error as string) ||
        (errorData.detail as string) ||
        'An error occurred'
      );
    }
    return 'An unknown error occurred';
  }

  /**
   * Makes a GET request with retry logic
   */
  protected async get<T>(
    path: string,
    params?: Record<string, unknown>,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    return this.requestWithRetry<T>(() =>
      this.client.get<T>(path, { ...config, params })
    );
  }

  /**
   * Makes a POST request with retry logic
   */
  protected async post<T>(
    path: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    return this.requestWithRetry<T>(() =>
      this.client.post<T>(path, data, config)
    );
  }

  /**
   * Makes a PUT request with retry logic
   */
  protected async put<T>(
    path: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    return this.requestWithRetry<T>(() =>
      this.client.put<T>(path, data, config)
    );
  }

  /**
   * Makes a PATCH request with retry logic
   */
  protected async patch<T>(
    path: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    return this.requestWithRetry<T>(() =>
      this.client.patch<T>(path, data, config)
    );
  }

  /**
   * Makes a DELETE request with retry logic
   */
  protected async delete<T>(
    path: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    return this.requestWithRetry<T>(() =>
      this.client.delete<T>(path, config)
    );
  }

  /**
   * Executes a request with exponential backoff retry logic
   */
  private async requestWithRetry<T>(
    requestFn: () => Promise<AxiosResponse<T>>,
    attempt: number = 1
  ): Promise<ApiResponse<T>> {
    try {
      const response = await requestFn();
      return this.transformResponse(response);
    } catch (error) {
      // Only retry on specific errors (network issues, 5xx, rate limits)
      const shouldRetry = this.shouldRetryError(error);
      
      if (shouldRetry && attempt < this.config.retryAttempts) {
        const delay = this.calculateRetryDelay(attempt);
        logger.warn(
          `Request failed, retrying in ${delay}ms (attempt ${attempt}/${this.config.retryAttempts})`
        );
        
        await this.sleep(delay);
        return this.requestWithRetry(requestFn, attempt + 1);
      }
      
      throw error;
    }
  }

  /**
   * Determines if an error should trigger a retry
   */
  private shouldRetryError(error: unknown): boolean {
    if (error instanceof ApiClientError) {
      // Retry on server errors (5xx) and rate limits
      return (
        (error.status !== undefined && error.status >= 500) ||
        error instanceof RateLimitError
      );
    }
    // Retry on network errors
    return true;
  }

  /**
   * Calculates retry delay with exponential backoff
   */
  private calculateRetryDelay(attempt: number): number {
    return this.config.retryDelay * Math.pow(2, attempt - 1);
  }

  /**
   * Utility function to sleep for a given duration
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Transforms Axios response to our ApiResponse format
   */
  private transformResponse<T>(response: AxiosResponse<T>): ApiResponse<T> {
    return {
      data: response.data,
      status: response.status,
      statusText: response.statusText,
      headers: response.headers as Record<string, string>,
    };
  }
}

