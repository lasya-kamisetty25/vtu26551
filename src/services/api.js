// ============================================================
// API Service Layer
//
// Axios instance with:
//   - Configured base URL
//   - Request interceptor  → logs every outgoing request
//   - Response interceptor → logs every successful response
//   - Error interceptor    → logs failures, normalises error shape
//
// All exported functions mirror the server's REST endpoints.
// ============================================================

import axios from 'axios';
import { BASE_URL } from '../utils/constants';
import {
  logApiRequest,
  logApiResponse,
  logApiError,
  logWarning,
} from './logger';

// ─── Axios Instance ───────────────────────────────────────────

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ─── Request Interceptor ─────────────────────────────────────

apiClient.interceptors.request.use(
  (config) => {
    logApiRequest(config.url, config.params || {});
    return config;
  },
  (error) => {
    logApiError('REQUEST_SETUP', error);
    return Promise.reject(error);
  }
);

// ─── Response Interceptor ────────────────────────────────────

apiClient.interceptors.response.use(
  (response) => {
    logApiResponse(
      response.config.url,
      response.status,
      // Preview only — avoid logging huge payloads
      Array.isArray(response.data)
        ? `Array[${response.data.length}]`
        : typeof response.data
    );
    return response;
  },
  (error) => {
    const url = error.config?.url || 'unknown';
    logApiError(url, error);

    if (!error.response) {
      // Network error / timeout
      return Promise.reject({
        type: 'NETWORK_ERROR',
        message: 'Unable to reach the server. Please check your connection.',
        original: error,
      });
    }

    const { status } = error.response;

    if (status === 404) {
      return Promise.reject({
        type: 'NOT_FOUND',
        message: 'The requested resource was not found.',
        original: error,
      });
    }

    if (status >= 500) {
      return Promise.reject({
        type: 'SERVER_ERROR',
        message: 'A server error occurred. Please try again later.',
        original: error,
      });
    }

    return Promise.reject({
      type: 'API_ERROR',
      message: error.response?.data?.message || 'An unexpected error occurred.',
      original: error,
    });
  }
);

// ─── Endpoint Functions ───────────────────────────────────────

/**
 * Fetch notifications from the server.
 *
 * @param {Object} params - Optional query parameters.
 * @param {number} [params.page] - Page number (1-based).
 * @param {number} [params.limit] - Items per page.
 * @param {string} [params.notification_type] - Filter by type.
 * @returns {Promise<Array>} Resolved array of notification objects.
 */
export async function fetchNotifications(params = {}) {
  // Strip undefined/empty values before sending
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== undefined && v !== null && v !== ''
    )
  );

  if (Object.keys(cleanParams).length === 0) {
    logWarning('fetchNotifications called with no params — fetching all');
  }

  const response = await apiClient.get('/notifications', { params: cleanParams });

  // Normalise: the API may return an array directly or wrap it
  const data = response.data;
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.notifications)) return data.notifications;
  if (data && Array.isArray(data.data)) return data.data;

  logWarning('Unexpected API response shape', data);
  return [];
}

export default apiClient;
