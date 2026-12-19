import axiosInstance from './axiosInstance.js';

export const dashboardApi = {
  getSummary: (month, year) =>
    axiosInstance.get('/dashboard/summary', { params: { month, year } }).then((r) => r.data),
};
