import api from './api';

// Remove empty filters so the URL stays clean.
const clean = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));

export const getProducts = (params = {}) =>
  api.get('/products', { params: clean(params) }).then((r) => r.data);
export const getProduct = (id) => api.get(`/products/${id}`).then((r) => r.data.product);
export const createProduct = (formData) =>
  api.post('/products', formData).then((r) => r.data.product);
export const updateProduct = (id, formData) =>
  api.put(`/products/${id}`, formData).then((r) => r.data.product);
export const deleteProduct = (id) => api.delete(`/products/${id}`);
