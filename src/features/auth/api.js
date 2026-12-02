import api from '@/api/api';
import { getUsers } from '@/features/users/api';

const API_READY = import.meta.env.VITE_API_READY === 'true';

/**
 * Inicia sesión.
 *
 * En modo mock valida las credenciales contra users.json / localStorage.
 * En modo API ejecuta POST /auth/login y devuelve el usuario.
 *
 * @param {string} email
 * @param {string} password
 * @returns {Promise<object>} Usuario autenticado, sin contraseña.
 */
export async function login(email, password) {
    if (!API_READY) {
        const normalizedEmail = email.trim().toLowerCase();
        const users = await getUsers();
        const user = users.find(
            (item) =>
                item.email.toLowerCase() === normalizedEmail &&
                item.password === password
        );

        if (!user) {
            throw new Error(
                'El correo electrónico o la contraseña son incorrectos.'
            );
        }

        if (!user.active) {
            throw new Error(
                'Tu cuenta está desactivada. Contactá a la veterinaria.'
            );
        }

        const { password: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }

    const { data } = await api.post('/auth/login', { email, password });
    return data.data.user;
}

/**
 * Devuelve el usuario de la sesión actual, o null si no hay sesión.
 *
 * La cookie HttpOnly viaja sola a GET /auth/me. Sirve para restaurar la
 * sesión después de recargar la página.
 *
 * @returns {Promise<object|null>}
 */
export async function getSession() {
    if (!API_READY) {
        return null;
    }

    const { data } = await api.get('/auth/me');
    return data.data.user;
}

/**
 * Cierra la sesión en el backend y limpia las cookies.
 *
 * @returns {Promise<void>}
 */
export async function logout() {
    if (!API_READY) {
        return;
    }

    await api.post('/auth/logout');
}