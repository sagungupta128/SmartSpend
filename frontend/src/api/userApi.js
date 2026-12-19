import axiosInstance from './axiosInstance.js';

export const userApi = {
  getProfile: () => axiosInstance.get('/users/profile').then((r) => r.data),
  updateProfile: (payload) => axiosInstance.put('/users/profile', payload).then((r) => r.data),
  changePassword: (payload) =>
    axiosInstance.put('/users/change-password', payload).then((r) => r.data),
};
