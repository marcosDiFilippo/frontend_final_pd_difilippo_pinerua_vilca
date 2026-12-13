const SESSION_ERROR_CODES = new Set([
    'UNAUTHORIZED',
    'INVALID_TOKEN',
    'TOKEN_REVOKED_OR_EXPIRED',
]);

/**
 * Indica si un error de la API corresponde a una sesión que ya no es válida.
 *
 * Estos errores no deben mostrarse en la interfaz: el usuario tiene que ser
 * deslogueado y redirigido al inicio.
 *
 * @param {object} error Error de Axios.
 * @returns {boolean}
 */
export function isSessionError(error) {
    const status = error.response?.status;
    const code = error.response?.data?.error?.code;

    return (
        (status === 401 && SESSION_ERROR_CODES.has(code)) ||
        (status === 403 && code === 'ACCOUNT_DISABLED')
    );
}

/**
 * Detecta los endpoints de autenticación que manejan sus errores en pantalla.
 *
 * El login y el registro deben poder mostrar credenciales incorrectas o una
 * cuenta desactivada. La comprobación inicial de sesión no debe redirigir,
 * porque en /login o / el usuario puede no tener sesión todavía.
 *
 * @param {object} [config] Configuración de la request de Axios.
 * @returns {boolean}
 */
export function isAuthFlowRequest(config) {
    const method = (config?.method || 'get').toLowerCase();
    const url = config?.url;
    const isEndpoint = (path) =>
        url === path || Boolean(url?.endsWith(path));

    if (
        isEndpoint('/auth/login') ||
        isEndpoint('/auth/register') ||
        isEndpoint('/auth/logout')
    ) {
        return true;
    }

    return method === 'get' && isEndpoint('/auth/me');
}

let redirecting = false;

/**
 * Redirige al inicio una sola vez por carga de la aplicación.
 *
 * Se usa una redirección completa para descartar el estado en memoria y
 * evitar que quede visible una pantalla protegida con datos obsoletos.
 */
export function redirectToHomeOnce() {
    if (redirecting) return;

    redirecting = true;

    if (typeof window !== 'undefined') {
        window.location.replace('/');
    }
}
