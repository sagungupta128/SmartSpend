import axiosInstance from './axiosInstance.js';

export const authApi = {
  register: (payload) => axiosInstance.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => axiosInstance.post('/auth/login', payload).then((r) => r.data),
  forgotPassword: (payload) =>
    axiosInstance.post('/auth/forgot-password', payload).then((r) => r.data),
  resetPassword: (payload) =>
    axiosInstance.post('/auth/reset-password', payload).then((r) => r.data),
  me: () => axiosInstance.get('/auth/me').then((r) => r.data),
};
