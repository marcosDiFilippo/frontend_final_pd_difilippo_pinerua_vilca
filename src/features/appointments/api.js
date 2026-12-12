import api from '@/api/api';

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
        appointmentDate:
            appointment.appointmentDate ?? appointment.date,
        appointmentTime:
            appointment.appointmentTime ?? appointment.time,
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
    const { data } = await api.get('/appointments', {
        params: { limit: 100, ...params },
    });

    return data.data.map(fromApi);
}

export async function updateAppointment(id, changes) {
    const { data } = await api.patch(
        `/appointments/${id}`,
        toPatchPayload(changes)
    );

    return fromApi(data.data.appointment);
}

export async function replaceAppointment(id, appointment) {
    const { data } = await api.put(`/appointments/${id}`, {
        petId: appointment.petId,
        veterinarianId: appointment.veterinarianId,
        treatmentId: appointment.treatmentId ?? null,
        appointmentDate:
            appointment.appointmentDate ?? appointment.date,
        appointmentTime:
            appointment.appointmentTime ?? appointment.time,
        durationMinutes: appointment.durationMinutes,
        reason: appointment.reason,
        amount: appointment.amount,
        notes: appointment.notes ?? null,
        status: appointment.status,
    });

    return fromApi(data.data.appointment);
}

export async function deleteAppointment(id) {
    await api.delete(`/appointments/${id}`);
}

export async function createAppointment(appointment) {
    const { data } = await api.post(
        '/appointments',
        toCreatePayload(appointment)
    );

    return fromApi(data.data.appointment);
}

export async function getAvailability(
    veterinarianId,
    date,
    options = {}
) {
    const { data } = await api.get(
        `/veterinarians/${veterinarianId}/availability`,
        {
            params: {
                date,
                durationMinutes: options.durationMinutes ?? 30,
                excludeAppointmentId: options.excludeAppointmentId,
            },
        }
    );

    return data.data.slots;
}
