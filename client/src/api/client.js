import axios from 'axios';
import { handleMockRequest } from './mockBackend';

const CONFIGURED_API_URL = import.meta.env.VITE_API_URL;
let useDemoFallback = false;

const api = axios.create({
  baseURL: CONFIGURED_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('parkshare_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Once static deployment without backend is detected, route directly to demo fallback
  if (useDemoFallback && !CONFIGURED_API_URL) {
    config.adapter = async (cfg) => {
      const result = await handleMockRequest(cfg);
      return {
        data: result.data,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: cfg,
      };
    };
  }

  return config;
});

api.interceptors.response.use(
  (response) => {
    // Detect static host returning index.html for /api/* requests
    const contentType = String(response.headers?.['content-type'] || '');
    if (
      !CONFIGURED_API_URL &&
      (contentType.includes('text/html') ||
        (typeof response.data === 'string' && response.data.trim().startsWith('<!')))
    ) {
      useDemoFallback = true;
      return handleMockRequest(response.config).then((res) => ({
        ...response,
        data: res.data,
      }));
    }
    return response;
  },
  (error) => {
    const status = error.response?.status;
    const isMissingStaticBackend =
      !CONFIGURED_API_URL &&
      !error.config?._retriedMock &&
      (!error.response || status === 404 || status === 405 || status === 502 || status === 503);

    if (isMissingStaticBackend) {
      useDemoFallback = true;
      const retryConfig = { ...error.config, _retriedMock: true };
      return handleMockRequest(retryConfig).then((res) => ({
        data: res.data,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: retryConfig,
      }));
    }

    const message =
      error.response?.data?.error ||
      error.message ||
      'Something went wrong. Please try again.';
    return Promise.reject(Object.assign(error, { friendlyMessage: message }));
  }
);

export default api;
