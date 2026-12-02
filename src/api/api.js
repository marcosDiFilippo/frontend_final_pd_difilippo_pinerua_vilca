import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  withCredentials: true,
  xsrfCookieName: import.meta.env.VITE_XSRF_COOKIE_NAME || 'csrf_token',
  xsrfHeaderName: import.meta.env.VITE_XSRF_HEADER_NAME || 'X-CSRF-Token',
});

export default api;
