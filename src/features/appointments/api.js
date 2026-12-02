import api from '@/api/api';
import appointmentsMock from './mocks/appointments.json';
import { hydrateDateOffset } from '@/utils/dates';
import { getFreeSlots } from './utils';

const API_READY = import.meta.env.VITE_API_READY === 'true';
const STORAGE_KEY = 'patasana_appointments';
const initialAppointments = hydrateDateOffset(
    appointmentsMock,
    'dateOffsetDays',
    'date'
);

const readMock = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : initialAppointments;
    } catch {
        return initialAppointments;
    }
};

const writeMock = (appointments) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
};

const fromApi = (appointment) =>
    appointment
        ? {
            ...appointment,
            date: appointment.appointmentDate,
            time: appointment.appointmentTime,
        }
        : appointment;

const toCreatePayload = (appointment) => {
    const payload = {
        petId: appointment.petId,
        veterinarianId: appointment.veterinarianId,
        appointmentDate: appointment.appointmentDate ?? appointment.date,
        appointmentTime: appointment.appointmentTime ?? appointment.time,
        durationMinutes: appointment.durationMinutes ?? 30,
        reason: appointment.reason,
    };

    if (appointment.treatmentId !== undefined) {
        payload.treatmentId = appointment.treatmentId;
    }
    if (appointment.status !== undefined) {
        payload.status = appointment.status;
    }
    if (appointment.amount !== undefined) {
        payload.amount = appointment.amount;
    }
    if (appointment.notes !== undefined) {
        payload.notes = appointment.notes;
    }

    return payload;
};

const toPatchPayload = (changes) => {
    const payload = {};

    if (changes.date !== undefined) {
        payload.appointmentDate = changes.date;
    }
    if (changes.time !== undefined) {
        payload.appointmentTime = changes.time;
    }
    if (changes.appointmentDate !== undefined) {
        payload.appointmentDate = changes.appointmentDate;
    }
    if (changes.appointmentTime !== undefined) {
        payload.appointmentTime = changes.appointmentTime;
    }
    if (changes.status !== undefined) {
        payload.status = changes.status;
    }
    if (changes.reason !== undefined) {
        payload.reason = changes.reason;
    }
    if (changes.notes !== undefined) {
        payload.notes = changes.notes;
    }
    if (changes.amount !== undefined) {
        payload.amount = changes.amount;
    }
    if (changes.durationMinutes !== undefined) {
        payload.durationMinutes = changes.durationMinutes;
    }
    if (changes.veterinarianId !== undefined) {
        payload.veterinarianId = changes.veterinarianId;
    }

    return payload;
};

export async function getAppointments(params = {}) {
    if (!API_READY) {
        return readMock();
    }

    const { data } = await api.get('/appointments', {
        params: { limit: 100, ...params },
    });

    return data.data.map(fromApi);
}

export async function updateAppointment(id, changes) {
    if (!API_READY) {
        const appointments = readMock();
        const updated = appointments.map((appointment) =>
            Number(appointment.id) === Number(id)
                ? { ...appointment, ...changes, id: appointment.id }
                : appointment
        );
        writeMock(updated);
        return updated.find(
            (appointment) => Number(appointment.id) === Number(id)
        );
    }

    const { data } = await api.patch(
        `/appointments/${id}`,
        toPatchPayload(changes)
    );

    return fromApi(data.data.appointment);
}

export async function createAppointment(appointment) {
    if (!API_READY) {
        const appointments = await getAppointments();
        const nextId =
            appointments.reduce(
                (max, item) => Math.max(max, Number(item.id) || 0),
                0
            ) + 1;
        const created = { ...appointment, id: nextId };

        writeMock([...appointments, created]);
        return created;
    }

    const { data } = await api.post(
        '/appointments',
        toCreatePayload(appointment)
    );

    return fromApi(data.data.appointment);
}

export async function getAvailability(veterinarianId, date) {
    if (!API_READY) {
        const appointments = await getAppointments();
        return getFreeSlots(appointments, { veterinarianId, date });
    }

    const { data } = await api.get(
        `/veterinarians/${veterinarianId}/availability`,
        { params: { date } }
    );

    return data.data.slots;
}