import axios from 'axios';

const BASE_URL = 'https://685013d7e7c42cfd17974a33.mockapi.io';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const taxesAPI = {
  getTaxes: () => api.get('/taxes'),
  getTax: (id) => api.get(`/taxes/${id}`),
  updateTax: (id, data) => api.put(`/taxes/${id}`, data),
  createTax: (data) => api.post('/taxes', data),
  deleteTax: (id) => api.delete(`/taxes/${id}`),
};

export const countriesAPI = {
  getCountries: () => api.get('/countries'),
};

export default api;