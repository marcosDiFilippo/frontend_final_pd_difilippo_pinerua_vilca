import api from '@/api/api';

/**
 * Devuelve los veterinarios activos.
 *
 * GET /veterinarians está permitido para todos los roles autenticados.
 *
 * @returns {Promise<Array<object>>}
 */
export async function getVeterinarians() {
    const { data } = await api.get('/veterinarians');

    return data.data.map((vet) => ({
        ...vet,
        role: 'veterinarian',
    }));
}

/**
 * Devuelve el directorio de usuarios y veterinarios.
 *
 * GET /users: devuelve los usuarios permitidos para el rol autenticado.
 * GET /veterinarians: devuelve los veterinarios activos.
 *
 * @returns {Promise<Array<object>>}
 */
export async function getUsers() {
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
        usersResult.status === 'fulfilled'
            ? usersResult.value.data.data
            : null;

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
 * @returns {Promise<object>} Usuario creado.
 */
export async function createUser(user) {
    const { data } = await api.post('/users', user);
    return data.data.user;
}

/**
 * Actualiza un usuario. Solo admin.
 *
 * El backend no permite modificar el email.
 *
 * @param {number} id
 * @param {object} changes
 * @returns {Promise<object>}
 */
export async function updateUser(id, changes) {
    const { email: _email, ...payload } = changes;

    const { data } = await api.patch(`/users/${id}`, payload);
    return data.data.user;
}
