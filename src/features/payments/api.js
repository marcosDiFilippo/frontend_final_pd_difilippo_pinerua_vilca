import api from '@/api/api';

const fromApi = (payment) =>
    payment
        ? {
            ...payment,
            date: payment.paymentDate
                ? String(payment.paymentDate).slice(0, 10)
                : '',
        }
        : payment;

const toDateTimePayload = (value) =>
    value ? new Date(value).toISOString() : undefined;

/**
 * Obtiene los pagos.
 *
 * @param {object} [params] Filtros: appointmentId, from, to, method.
 * @returns {Promise<Array<object>>}
 */
export async function getPayments(params = {}) {
    const { data } = await api.get('/payments', {
        params: { limit: 100, ...params },
    });

    return data.data.map(fromApi);
}

/**
 * Registra un pago.
 *
 * @param {object} payment
 * @returns {Promise<object>}
 */
export async function createPayment(payment) {
    const { data } = await api.post('/payments', {
        appointmentId: Number(payment.appointmentId),
        amount: Number(payment.amount),
        method: payment.method,
        paymentDate: toDateTimePayload(payment.paymentDate),
    });

    return fromApi(data.data);
}

/**
 * Actualiza un pago.
 *
 * @param {number} id
 * @param {object} changes
 * @returns {Promise<object>}
 */
export async function updatePayment(id, changes) {
    const payload = {};

    if (changes.amount !== undefined) {
        payload.amount = Number(changes.amount);
    }
    if (changes.method !== undefined) {
        payload.method = changes.method;
    }
    if (changes.paymentDate !== undefined) {
        payload.paymentDate = toDateTimePayload(changes.paymentDate);
    }

    const { data } = await api.patch(`/payments/${id}`, payload);

    return fromApi(data.data);
}

/**
 * Elimina un pago.
 *
 * @param {number} id
 * @returns {Promise<void>}
 */
export async function deletePayment(id) {
    await api.delete(`/payments/${id}`);
}