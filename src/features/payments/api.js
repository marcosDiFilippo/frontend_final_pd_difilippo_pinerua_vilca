import api from '@/api/api';
import paymentsMock from './mocks/payments.json';
import { hydrateDateOffset } from '@/utils/dates';

const API_READY = import.meta.env.VITE_API_READY === 'true';
const STORAGE_KEY = 'patasana_payments';
const initialPayments = hydrateDateOffset(paymentsMock, 'dateOffsetDays', 'date');

const readMock = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : initialPayments;
    } catch {
        return initialPayments;
    }
};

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
    if (!API_READY) {
        return readMock();
    }

    const { data } = await api.get('/payments', {
        params: { limit: 100, ...params },
    });

    return data.data.map(fromApi);
}