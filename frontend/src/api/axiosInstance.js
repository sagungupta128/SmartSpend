import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'smartspend_jwt_token';

let onUnauthorizedCallback = null;

export const getStoredToken = () =>
  localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);

export const saveToken = (token, rememberMe = true) => {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  if (!token) return;
  if (rememberMe) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.setItem(TOKEN_KEY, token);
  }
};

export const clearStoredToken = () => {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
};

export const setUnauthorizedHandler = (cb) => {
  onUnauthorizedCallback = cb;
};

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isAuthRequest =
      error.config?.url?.includes('/auth/login') ||
      error.config?.url?.includes('/auth/register') ||
      error.config?.url?.includes('/auth/forgot-password') ||
      error.config?.url?.includes('/auth/reset-password');

    if (status === 401 && !isAuthRequest) {
      clearStoredToken();
      if (onUnauthorizedCallback) onUnauthorizedCallback();
    }
    return Promise.reject(error);
  }
);

export const extractApiError = (err, fallback = 'Unable to connect to server') => {
  const data = err?.response?.data;
  if (data?.fieldErrors && typeof data.fieldErrors === 'object') {
    const firstFieldMsg = Object.values(data.fieldErrors)[0];
    if (firstFieldMsg) return firstFieldMsg;
  }
  if (data?.message) return data.message;
  if (data?.error) return data.error;
  const status = err?.response?.status;
  if (status === 401) return 'Session expired or unauthorized. Please log in again.';
  if (status === 403) return 'You do not have permission to perform this action.';
  if (status === 404) return 'Requested resource was not found.';
  if (status === 409) return 'This record already exists.';
  if (status >= 500) {
    return 'Server error or backend unreachable. Please ensure the Spring Boot server and MySQL are running.';
  }
  if (err?.message === 'Network Error') {
    return 'Backend server is unreachable. Ensure Spring Boot is running on port 8080.';
  }
  return err?.message || fallback;
};

export default axiosInstance;
