import api from '@/api/api';

/**
 * Obtiene las mascotas.
 *
 * @param {object} [params] Filtros: active, species, search, ownerId.
 * @returns {Promise<Array<object>>}
 */
export async function getPets(params = {}) {
    const { data } = await api.get('/pets', {
        params: { limit: 100, ...params },
    });

    return data.data;
}

/**
 * Crea una mascota.
 *
 * El backend determina el dueño automáticamente para los clientes.
 *
 * @param {object} pet
 * @returns {Promise<object>}
 */
export async function createPet(pet) {
    const { name, species, breed, sex, birthDate, weight } = pet;

    const { data } = await api.post('/pets', {
        name,
        species,
        breed: breed?.trim() ? breed.trim() : null,
        sex,
        birthDate,
        weight,
    });

    return data.data.pet;
}

/**
 * Actualiza una mascota.
 *
 * El backend requiere todos los campos del esquema de actualización.
 *
 * @param {number} id
 * @param {object} changes
 * @returns {Promise<object>}
 */
export async function updatePet(id, changes) {
    const { name, species, breed, sex, birthDate, weight, active } = changes;

    const payload = {
        name,
        species,
        breed: breed?.trim() ? breed.trim() : null,
        sex,
        birthDate,
        weight,
    };

    if (active !== undefined) {
        payload.active = active;
    }

    const { data } = await api.patch(`/pets/${id}`, payload);

    return data.data.pet;
}

/**
 * Desactiva una mascota.
 *
 * @param {number} id
 * @returns {Promise<void>}
 */
export async function deletePet(id) {
    await api.delete(`/pets/${id}`);
}
