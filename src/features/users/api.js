import api from '@/api/api';
import usersMock from './mocks/users.json';

const API_READY = import.meta.env.VITE_API_READY === 'true';
const STORAGE_KEY = 'patasana_users';

const readMock = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : usersMock;
    } catch {
        return usersMock;
    }
};

const writeMock = (users) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
};

const normalizeEmail = (email) => email.trim().toLowerCase();

const withoutPassword = (user) => {
    const { password: _password, ...rest } = user;
    return rest;
};

/**
 * Devuelve el directorio de usuarios que necesita cada pantalla.
 *
 * En modo mock devuelve users.json / localStorage.
 *
 * En modo API combina:
 * - GET /users: admin ve todos; recepción y veterinario ven clientes.
 * - GET /veterinarians: disponible para todos los roles.
 *
 * Así una sola función sirve para resolver nombres de dueños y de
 * veterinarios. Si un rol no puede usar /users (cliente), se ignora ese 403.
 *
 * @returns {Promise<Array<object>>}
 */
export async function getUsers() {
    if (!API_READY) {
        return readMock();
    }

    const [usersResult, vetsResult] = await Promise.allSettled([
        api.get('/users', { params: { limit: 100 } }),
        api.get('/veterinarians'),
    ]);

    if (
        usersResult.status === 'rejected' &&
        vetsResult.status === 'rejected'
    ) {
        throw usersResult.reason;
    }

    const payload =
        usersResult.status === 'fulfilled' ? usersResult.value.data.data : null;

    const users = Array.isArray(payload)
        ? payload
        : payload?.users ?? [];

    const vets =
        vetsResult.status === 'fulfilled'
            ? vetsResult.value.data.data.map((vet) => ({
                ...vet,
                role: 'veterinarian',
            }))
            : [];

    // Los usuarios completos pisan a los veterinarios parciales.
    const byId = new Map();
    for (const user of [...vets, ...users]) {
        byId.set(user.id, { ...byId.get(user.id), ...user });
    }

    return [...byId.values()];
}

/**
 * Crea un usuario. Solo admin.
 *
 * @param {object} user Datos del usuario.
 * @returns {Promise<object>} Usuario creado, sin contraseña.
 */
export async function createUser(user) {
    if (!API_READY) {
        const users = readMock();
        const email = normalizeEmail(user.email);

        if (users.some((item) => normalizeEmail(item.email) === email)) {
            throw new Error(
                'Ya existe otro usuario con ese correo electrónico.'
            );
        }

        const nextId =
            users.reduce(
                (max, item) => Math.max(max, Number(item.id) || 0),
                0
            ) + 1;

        const created = {
            ...user,
            id: nextId,
            email,
            active: user.active !== false,
        };

        writeMock([...users, created]);
        return withoutPassword(created);
    }

    const { data } = await api.post('/users', user);
    return data.data.user;
}

/**
 * Actualiza un usuario. Solo admin.
 *
 * El backend no permite cambiar el email, así que se descarta.
 *
 * @param {number} id
 * @param {object} changes
 * @returns {Promise<object>}
 */
export async function updateUser(id, changes) {
    if (!API_READY) {
        const users = await getUsers();
        const email = changes.email
            ? normalizeEmail(changes.email)
            : undefined;

        const emailTaken =
            email &&
            users.some(
                (item) =>
                    Number(item.id) !== Number(id) &&
                    normalizeEmail(item.email) === email
            );

        if (emailTaken) {
            throw new Error(
                'Ya existe otro usuario con ese correo electrónico.'
            );
        }

        const updated = users.map((item) =>
            Number(item.id) === Number(id)
                ? {
                    ...item,
                    ...changes,
                    ...(email ? { email } : {}),
                    id: item.id,
                }
                : item
        );

        writeMock(updated);

        const user = updated.find(
            (item) => Number(item.id) === Number(id)
        );
        return withoutPassword(user);
    }

    const { email: _email, ...payload } = changes;
    const { data } = await api.patch(`/users/${id}`, payload);
    return data.data.user;
}

/**
 * Actualiza el perfil del usuario logueado (PATCH /auth/me).
 *
 * @param {object} changes firstName, lastName y phone.
 * @returns {Promise<object>} Usuario actualizado.
 */
export async function updateProfile(changes) {
    const { firstName, lastName, phone } = changes;

    const { data } = await api.patch('/auth/me', {
        firstName,
        lastName,
        phone,
    });

    return data.data.user;
}

/**
 * Cambia la contraseña del usuario logueado.
 *
 * El backend exige confirmPassword; el front usa la misma contraseña nueva.
 * El id se mantiene por compatibilidad con el modo mock.
 *
 * @param {number} id
 * @param {string} currentPassword
 * @param {string} newPassword
 * @returns {Promise<void>}
 */
export async function changePassword(id, currentPassword, newPassword) {
    if (!API_READY) {
        const users = await getUsers();
        const user = users.find((item) => Number(item.id) === Number(id));

        if (!user || user.password !== currentPassword) {
            throw new Error('La contraseña actual no es correcta.');
        }

        const updated = users.map((item) =>
            Number(item.id) === Number(id)
                ? { ...item, password: newPassword }
                : item
        );
        writeMock(updated);
        return;
    }

    await api.patch('/auth/me/password', {
        currentPassword,
        newPassword,
        confirmPassword: newPassword,
    });
}