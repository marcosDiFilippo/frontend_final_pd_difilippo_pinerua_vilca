import api from '@/api/api';

// Solo los campos que acepta POST /treatments.
const toCreatePayload = (treatment) => {
    const payload = {
        petId: treatment.petId,
        name: treatment.name,
        notes: treatment.notes?.trim() ? treatment.notes.trim() : null,
        totalSessions: treatment.totalSessions,
        startDate: treatment.startDate,
    };

    if (treatment.veterinarianId !== undefined) {
        payload.veterinarianId = treatment.veterinarianId;
    }

    return payload;
};

// Solo los campos que acepta PATCH /treatments/:id.
const toUpdatePayload = (changes) => {
    const payload = {};

    if (changes.name !== undefined) {
        payload.name = changes.name;
    }
    if (changes.notes !== undefined) {
        payload.notes = changes.notes;
    }
    if (changes.totalSessions !== undefined) {
        payload.totalSessions = changes.totalSessions;
    }
    if (changes.startDate !== undefined) {
        payload.startDate = changes.startDate;
    }
    if (changes.status !== undefined) {
        payload.status = changes.status;
    }

    return payload;
};

/**
 * Obtiene los tratamientos.
 *
 * @param {object} [params] Filtros: petId, veterinarianId, status, from, to.
 * @returns {Promise<Array<object>>}
 */
export async function getTreatments(params = {}) {
    const { data } = await api.get('/treatments', {
        params: { limit: 100, ...params },
    });

    return data.data;
}

/**
 * Crea un tratamiento.
 *
 * @param {object} treatment
 * @returns {Promise<object>}
 */
export async function createTreatment(treatment) {
    const { data } = await api.post(
        '/treatments',
        toCreatePayload(treatment)
    );

    return data.data.treatment;
}

/**
 * Actualiza un tratamiento.
 *
 * @param {number} id
 * @param {object} changes
 * @returns {Promise<object>}
 */
export async function updateTreatment(id, changes) {
    const { data } = await api.put(`/treatments/${id}`, toUpdatePayload(changes));
    return data.data.treatment;
}

export async function deleteTreatment(id) {
    await api.delete(`/treatments/${id}`);
}