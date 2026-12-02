import api from '@/api/api';
import petsMock from './mocks/pets.json';

const API_READY = import.meta.env.VITE_API_READY === 'true';
const STORAGE_KEY = 'patasana_pets';

const readMock = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : petsMock;
    } catch {
        return petsMock;
    }
};

const writeMock = (pets) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pets));
};

/**
 * Obtiene las mascotas.
 *
 * @param {object} [params] Filtros: active, species, search, ownerId.
 * @returns {Promise<Array<object>>}
 */
export async function getPets(params = {}) {
    if (!API_READY) {
        return readMock();
    }

    const { data } = await api.get('/pets', {
        params: { limit: 100, ...params },
    });

    return data.data;
}

/**
 * Crea una mascota.
 *
 * El backend no acepta `active` al crear y decide el dueño solo:
 * si es un cliente, la mascota queda a su nombre.
 *
 * @param {object} pet
 * @returns {Promise<object>}
 */
export async function createPet(pet) {
    if (!API_READY) {
        const pets = readMock();
        const newPet = {
            ...pet,
            id:
                pets.reduce(
                    (max, item) => Math.max(max, Number(item.id) || 0),
                    0
                ) + 1,
        };
        writeMock([...pets, newPet]);
        return newPet;
    }

    const { name, species, breed, sex, birthDate, weight } = pet;

    const { data } = await api.post('/pets', {
        name,
        species,
        breed: breed && breed.trim() ? breed.trim() : null,
        sex,
        birthDate,
        weight,
    });

    return data.data.pet;
}

/**
 * Actualiza una mascota. El backend usa PUT y pide todos los campos.
 *
 * @param {number} id
 * @param {object} changes
 * @returns {Promise<object>}
 */
export async function updatePet(id, changes) {
    if (!API_READY) {
        const pets = readMock();
        const updated = pets.map((pet) =>
            Number(pet.id) === Number(id)
                ? { ...pet, ...changes, id: pet.id }
                : pet
        );
        writeMock(updated);
        return updated.find((pet) => Number(pet.id) === Number(id));
    }

    const { data } = await api.put(`/pets/${id}`, changes);
    return data.data.pet;
}

/**
 * Desactiva una mascota (DELETE /pets/:id, responde 204).
 *
 * @param {number} id
 * @returns {Promise<void>}
 */
export async function deletePet(id) {
    if (!API_READY) {
        writeMock(
            readMock().filter((pet) => Number(pet.id) !== Number(id))
        );
        return;
    }

    await api.delete(`/pets/${id}`);
}