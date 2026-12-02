import api from '@/api/api';
import treatmentsMock from './mocks/treatments.json';
import { hydrateDateOffset } from '@/utils/dates';

const API_READY = import.meta.env.VITE_API_READY === 'true';
const STORAGE_KEY = 'patasana_treatments';
const initialTreatments = hydrateDateOffset(
    treatmentsMock,
    'startDateOffsetDays',
    'startDate'
);

const readMock = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : initialTreatments;
    } catch {
        return initialTreatments;
    }
};

const writeMock = (treatments) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(treatments));
};

// Solo los campos que acepta POST /treatments.
// `status` no va: el backend siempre crea en `active`.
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

// Solo los campos que acepta PUT /treatments/:id.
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
    if (!API_READY) {
        return readMock();
    }

    const { data } = await api.get('/treatments', {
        params: { limit: 100, ...params },
    });

    return data.data;
}

/**
 * Crea un tratamiento con POST /treatments.
 *
 * @param {object} treatment
 * @returns {Promise<object>}
 */
export async function createTreatment(treatment) {
    if (!API_READY) {
        const treatments = await getTreatments();
        const nextId =
            treatments.reduce(
                (max, item) => Math.max(max, Number(item.id) || 0),
                0
            ) + 1;
        const created = { ...treatment, id: nextId };

        writeMock([...treatments, created]);
        return created;
    }

    const { data } = await api.post(
        '/treatments',
        toCreatePayload(treatment)
    );

    return data.data.treatment;
}

/**
 * Actualiza un tratamiento con PUT /treatments/:id.
 *
 * @param {number} id
 * @param {object} changes
 * @returns {Promise<object>}
 */
export async function updateTreatment(id, changes) {
    if (!API_READY) {
        const treatments = readMock();
        const updated = treatments.map((treatment) =>
            Number(treatment.id) === Number(id)
                ? { ...treatment, ...changes, id: treatment.id }
                : treatment
        );
        writeMock(updated);
        return updated.find(
            (treatment) => Number(treatment.id) === Number(id)
        );
    }

    const { data } = await api.put(
        `/treatments/${id}`,
        toUpdatePayload(changes)
    );

    return data.data.treatment;
}