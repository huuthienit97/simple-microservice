/**
 * HTTP client for inter-service communication
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';

export class HttpClient {
  private client: AxiosInstance;

  constructor(baseURL: string, timeout: number = 5000) {
    this.client = axios.create({
      baseURL,
      timeout,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor for logging
    this.client.interceptors.request.use(
      (config) => {
        console.log(`🌐 ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('❌ Request error:', error.message);
        return Promise.reject(error);
      }
    );

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => {
        console.log(`✅ ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        console.error(`❌ ${error.response?.status || 'Network Error'} ${error.config?.url}`);
        return Promise.reject(error);
      }
    );
  }

  /**
   * GET request
   */
  async get<T>(url: string, headers?: Record<string, string>): Promise<T> {
    const response: AxiosResponse<T> = await this.client.get(url, { headers });
    return response.data;
  }

  /**
   * POST request
   */
  async post<T>(url: string, data?: any, headers?: Record<string, string>): Promise<T> {
    const response: AxiosResponse<T> = await this.client.post(url, data, { headers });
    return response.data;
  }

  /**
   * PUT request
   */
  async put<T>(url: string, data?: any, headers?: Record<string, string>): Promise<T> {
    const response: AxiosResponse<T> = await this.client.put(url, data, { headers });
    return response.data;
  }

  /**
   * DELETE request
   */
  async delete<T>(url: string, headers?: Record<string, string>): Promise<T> {
    const response: AxiosResponse<T> = await this.client.delete(url, { headers });
    return response.data;
  }

  /**
   * Set default headers
   */
  setDefaultHeaders(headers: Record<string, string>): void {
    Object.assign(this.client.defaults.headers.common, headers);
  }

  /**
   * Set authorization header
   */
  setAuthToken(token: string): void {
    this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  /**
   * Remove authorization header
   */
  removeAuthToken(): void {
    delete this.client.defaults.headers.common['Authorization'];
  }
}

// Create service-specific clients
export const userServiceClient = new HttpClient(
  process.env.USER_SERVICE_URL || 'http://localhost:6001',
  5000
);

export const emailServiceClient = new HttpClient(
  process.env.EMAIL_SERVICE_URL || 'http://localhost:6003',
  5000
);
