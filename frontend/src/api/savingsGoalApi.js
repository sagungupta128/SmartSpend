import axiosInstance from './axiosInstance.js';

export const savingsGoalApi = {
  list: () => axiosInstance.get('/savings-goals').then((r) => r.data),
  create: (payload) => axiosInstance.post('/savings-goals', payload).then((r) => r.data),
  update: (id, payload) => axiosInstance.put(`/savings-goals/${id}`, payload).then((r) => r.data),
  addSavings: (id, amount) =>
    axiosInstance.post(`/savings-goals/${id}/add-savings`, { amount }).then((r) => r.data),
  remove: (id) => axiosInstance.delete(`/savings-goals/${id}`).then((r) => r.data),
};
