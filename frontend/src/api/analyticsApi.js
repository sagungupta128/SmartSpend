import axiosInstance from './axiosInstance.js';

export const analyticsApi = {
  weekly: () => axiosInstance.get('/analytics/weekly').then((r) => r.data),
  monthly: (year) =>
    axiosInstance.get('/analytics/monthly', { params: { year } }).then((r) => r.data),
  yearly: () => axiosInstance.get('/analytics/yearly').then((r) => r.data),
  categoryBreakdown: (params) =>
    axiosInstance.get('/analytics/category-breakdown', { params }).then((r) => r.data),
  insights: (month, year) =>
    axiosInstance.get('/analytics/insights', { params: { month, year } }).then((r) => r.data),
};
