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