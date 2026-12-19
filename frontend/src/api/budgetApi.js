import axiosInstance from './axiosInstance.js';

export const budgetApi = {
  list: (month, year) =>
    axiosInstance.get('/budgets', { params: { month, year } }).then((r) => r.data),
  create: (payload) => axiosInstance.post('/budgets', payload).then((r) => r.data),
  update: (id, payload) => axiosInstance.put(`/budgets/${id}`, payload).then((r) => r.data),
  remove: (id) => axiosInstance.delete(`/budgets/${id}`).then((r) => r.data),
};
