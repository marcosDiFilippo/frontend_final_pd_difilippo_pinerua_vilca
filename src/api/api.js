import axios from 'axios';

import {
  isAuthFlowRequest,
  isSessionError,
  redirectToHomeOnce,
} from './session';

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
      if (isSessionError(error) && !isAuthFlowRequest(error.config)) {
        redirectToHomeOnce();

        // La redirección reemplaza el documento. La promesa queda pendiente
        // a propósito para que ningún catch local pinte el error de sesión.
        return new Promise(() => {});
      }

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