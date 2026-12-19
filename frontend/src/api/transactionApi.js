import axiosInstance from './axiosInstance.js';

export const transactionApi = {
  list: (params) => axiosInstance.get('/transactions', { params }).then((r) => r.data),
  create: (payload) => axiosInstance.post('/transactions', payload).then((r) => r.data),
  update: (id, payload) => axiosInstance.put(`/transactions/${id}`, payload).then((r) => r.data),
  remove: (id) => axiosInstance.delete(`/transactions/${id}`).then((r) => r.data),
  exportCsv: (params) =>
    axiosInstance
      .get('/transactions/export', { params, responseType: 'blob' })
      .then((r) => r.data),
  exportMonthlyCsv: (month, year) =>
    axiosInstance
      .get('/transactions/export', { params: { month, year }, responseType: 'blob' })
      .then((r) => r.data),
};
