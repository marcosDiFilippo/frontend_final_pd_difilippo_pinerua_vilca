import { useEffect, useId, useState } from 'react';

import Button from '@/components/Button/Button';
import Input from '@/components/Input/Input';
import Modal from '@/components/Modal/Modal';
import Select from '@/components/Select/Select';
import useToast from '@/components/Toast/useToast';
import { createPayment, updatePayment } from '../api';
import './PaymentModal.css';

const METHODS = [
    { value: 'cash', label: 'Efectivo' },
    { value: 'transfer', label: 'Transferencia' },
    { value: 'card', label: 'Tarjeta' },
];

const formatMoney = (value) =>
    Number(value ?? 0).toLocaleString('es-AR', {
        style: 'currency',
        currency: 'ARS',
        maximumFractionDigits: 2,
    });

const formatDate = (iso) => {
    if (!iso) return '';

    const [year, month, day] = String(iso).split('-');

    return year && month && day
        ? `${day}/${month}/${year}`
        : iso;
};

const toDateTimeLocal = (value) => {
    const date = value ? new Date(value) : new Date();

    if (Number.isNaN(date.getTime())) {
        return '';
    }

    const pad = (part) => String(part).padStart(2, '0');

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
        date.getDate()
    )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

/**
 * Modal para registrar o editar un pago.
 *
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {'create'|'edit'} [props.mode='create']
 * @param {object|null} [props.payment]
 * @param {Array<object>} [props.appointments]
 * @param {number|null} [props.initialAppointmentId]
 * @param {Function} props.onClose
 * @param {Function} [props.onSaved]
 */
function PaymentModal({
                          isOpen,
                          mode = 'create',
                          payment = null,
                          appointments = [],
                          initialAppointmentId = null,
                          onClose,
                          onSaved,
                      }) {
    const toast = useToast();
    const formId = useId();

    const isEdit = mode === 'edit' && Boolean(payment);

    const [form, setForm] = useState({
        appointmentId: '',
        amount: '',
        method: 'cash',
        paymentDate: '',
    });
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!isOpen) return;

        if (isEdit) {
            setForm({
                appointmentId: String(payment.appointmentId),
                amount: String(payment.amount),
                method: payment.method,
                paymentDate: toDateTimeLocal(payment.paymentDate),
            });
        } else {
            const preset = appointments.find(
                (appointment) =>
                    Number(appointment.id) ===
                    Number(initialAppointmentId)
            );

            setForm({
                appointmentId: preset ? String(preset.id) : '',
                amount: preset ? String(preset.balance) : '',
                method: 'cash',
                paymentDate: toDateTimeLocal(),
            });
        }

        setErrors({});
    }, [
        isOpen,
        isEdit,
        payment,
        appointments,
        initialAppointmentId,
    ]);

    const selectedAppointment = isEdit
        ? payment?.appointment ??
        appointments.find(
            (appointment) =>
                Number(appointment.id) ===
                Number(payment?.appointmentId)
        )
        : appointments.find(
            (appointment) =>
                Number(appointment.id) ===
                Number(form.appointmentId)
        );

    const maxAmount = isEdit
        ? Number(selectedAppointment?.balance ?? 0) +
        Number(payment?.amount ?? 0)
        : Number(selectedAppointment?.balance ?? 0);

    const validate = () => {
        const next = {};

        if (!form.appointmentId) {
            next.appointmentId = 'Elegí un turno.';
        }

        if (!form.amount) {
            next.amount = 'Ingresá el importe.';
        } else {
            const amount = Number(form.amount);

            if (Number.isNaN(amount) || amount <= 0) {
                next.amount = 'El importe tiene que ser mayor a 0.';
            } else if (
                Math.abs(amount * 100 - Math.round(amount * 100)) >
                1e-8
            ) {
                next.amount = 'Usá como máximo dos decimales.';
            } else if (amount > maxAmount) {
                next.amount = `El importe no puede superar el saldo de ${formatMoney(
                    maxAmount
                )}.`;
            }
        }

        if (!form.method) {
            next.method = 'Elegí un método de pago.';
        }

        if (!form.paymentDate) {
            next.paymentDate = 'Ingresá la fecha del pago.';
        } else if (new Date(form.paymentDate) > new Date()) {
            next.paymentDate = 'La fecha no puede ser futura.';
        }

        return next;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (saving) return;

        const validationErrors = validate();

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setSaving(true);

        try {
            if (isEdit) {
                await updatePayment(payment.id, {
                    amount: Number(form.amount),
                    method: form.method,
                    paymentDate: form.paymentDate,
                });
                toast.success('Pago actualizado.');
            } else {
                await createPayment({
                    appointmentId: Number(form.appointmentId),
                    amount: Number(form.amount),
                    method: form.method,
                    paymentDate: form.paymentDate,
                });
                toast.success('Pago registrado.');
            }

            onSaved?.();
            onClose?.();
        } catch (err) {
            toast.error(
                err.message || 'No se pudo guardar el pago.'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleClose = saving ? () => {} : onClose;

    if (!isOpen) return null;

    const appointmentOptions = appointments
        .filter(
            (appointment) =>
                Number(appointment.balance) > 0 ||
                Number(appointment.id) ===
                Number(form.appointmentId)
        )
        .map((appointment) => ({
            value: String(appointment.id),
            label: isEdit
                ? `#${appointment.id} · ${formatDate(
                    appointment.date
                )} · ${appointment.reason}`
                : `#${appointment.id} · ${formatDate(
                    appointment.date
                )} · ${appointment.reason} · Saldo ${formatMoney(
                    appointment.balance
                )}`,
        }));

    return (
        <Modal
            isOpen={isOpen}
            title={isEdit ? 'Editar pago' : 'Registrar pago'}
            onClose={handleClose}
            footer={
                <>
                    <Button
                        variant="secondary"
                        onClick={handleClose}
                        disabled={saving}
                    >
                        Cancelar
                    </Button>

                    <Button
                        type="submit"
                        form={formId}
                        loading={saving}
                    >
                        {isEdit ? 'Guardar cambios' : 'Registrar pago'}
                    </Button>
                </>
            }
        >
            <form
                id={formId}
                className="payment-form"
                onSubmit={handleSubmit}
                noValidate
            >
                <Select
                    label="Turno"
                    options={appointmentOptions}
                    placeholder={isEdit ? undefined : 'Elegí un turno'}
                    value={form.appointmentId}
                    error={errors.appointmentId}
                    disabled={isEdit}
                    required
                    onChange={(event) => {
                        const appointmentId = event.target.value;
                        const appointment = appointments.find(
                            (item) =>
                                String(item.id) === appointmentId
                        );

                        setForm((current) => ({
                            ...current,
                            appointmentId,
                            amount: appointment
                                ? String(appointment.balance)
                                : current.amount,
                        }));
                    }}
                />

                <Input
                    label="Importe"
                    type="number"
                    min="0.01"
                    max={maxAmount > 0 ? maxAmount : undefined}
                    step="0.01"
                    value={form.amount}
                    error={errors.amount}
                    helpText={`Importe máximo: ${formatMoney(
                        maxAmount
                    )}`}
                    required
                    onChange={(event) =>
                        setForm((current) => ({
                            ...current,
                            amount: event.target.value,
                        }))
                    }
                />

                <Select
                    label="Método"
                    options={METHODS}
                    value={form.method}
                    error={errors.method}
                    required
                    onChange={(event) =>
                        setForm((current) => ({
                            ...current,
                            method: event.target.value,
                        }))
                    }
                />

                <Input
                    label="Fecha del pago"
                    type="datetime-local"
                    value={form.paymentDate}
                    error={errors.paymentDate}
                    required
                    onChange={(event) =>
                        setForm((current) => ({
                            ...current,
                            paymentDate: event.target.value,
                        }))
                    }
                />
            </form>
        </Modal>
    );
}

export default PaymentModal;