import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true, // send the httpOnly auth cookie
  headers: { 'X-Requested-With': 'XMLHttpRequest' }, // required by the server's CSRF guard
});

// Turns any Axios error into a message and (optionally) per-field errors for forms.
export const getErrorMessage = (err) =>
  err.response?.data?.message ||
  (err.code === 'ERR_NETWORK' ? 'Cannot reach the server. Is the API running?' : err.message) ||
  'Something went wrong';

export const getFieldErrors = (err) => err.response?.data?.errors || {};

export default api;
