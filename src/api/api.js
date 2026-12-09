import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: import.meta.env.VITE_XSRF_COOKIE_NAME || 'csrf_token',
  xsrfHeaderName: import.meta.env.VITE_XSRF_HEADER_NAME || 'X-CSRF-Token',
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
      const apiError = error.response?.data?.error;

      const normalized = new Error(
          apiError?.message ||
          error.message ||
          'No se pudo conectar con el servidor.'
      );

      normalized.code = apiError?.code;
      normalized.status = error.response?.status;
      normalized.details = apiError?.details;

      return Promise.reject(normalized);
    }
);

export default api;