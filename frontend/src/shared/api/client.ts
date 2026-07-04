import axios, { type InternalAxiosRequestConfig, type AxiosResponse, AxiosError } from 'axios';
import { env } from '@/config/env';
import { API_CONSTANTS } from '@/config/constants';

// Create base Axios instance
export const apiClient = axios.create({
  baseURL: env.VITE_API_URL,
  timeout: API_CONSTANTS.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // In a real app, retrieve token from Zustand or localStorage
    const token = localStorage.getItem('retailiq_access_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add correlation ID for tracing
    config.headers['X-Correlation-ID'] = crypto.randomUUID();
    
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    // Optionally unwrap response payload here if standardized
    return response;
  },
  (error: AxiosError) => {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      if (error.response.status === 401) {
        // Handle unauthorized access (e.g., trigger logout)
        localStorage.removeItem('retailiq_access_token');
        window.dispatchEvent(new CustomEvent('retailiq:unauthorized'));
      }
      
      // Log server errors for audit
      if (error.response.status >= 500) {
        console.error('[API Error] Server error:', error.response.data);
      }
    } else if (error.request) {
      // The request was made but no response was received
      console.error('[API Error] Network error or timeout', error.message);
    }
    return Promise.reject(error);
  }
);
