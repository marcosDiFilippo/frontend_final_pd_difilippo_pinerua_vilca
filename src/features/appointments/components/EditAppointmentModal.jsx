import { useEffect, useId, useMemo, useState } from 'react';

import Button from '@/components/Button/Button';
import Input from '@/components/Input/Input';
import Modal from '@/components/Modal/Modal';
import Select from '@/components/Select/Select';
import Textarea from '@/components/Textarea/Textarea';
import useToast from '@/components/Toast/useToast';
import {
    getAvailability,
    replaceAppointment,
} from '../api';
import { formatSlotRange } from '../utils';
import './EditAppointmentModal.css';

const toForm = (appointment) => ({
    petId: String(appointment.petId),
    vetId: String(appointment.veterinarianId),
    date: appointment.date ?? appointment.appointmentDate,
    time: appointment.time ?? appointment.appointmentTime,
    durationMinutes: String(appointment.durationMinutes ?? 30),
    reason: appointment.reason ?? '',
    amount: String(appointment.amount ?? 0),
    notes: appointment.notes ?? '',
});

const formatDisplayDate = (iso) => {
    if (!iso) return '—';

    const [year, month, day] = iso.split('-');

    if (!year || !month || !day) return iso;

    return `${day}/${month}/${year}`;
};

/**
 * Modal para editar un turno existente.
 *
 * Usa PUT para reemplazar el turno completo. El estado no se edita desde
 * esta pantalla: se conserva el estado actual del turno.
 *
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {object|null} props.appointment
 * @param {Array<object>} props.pets
 * @param {Array<object>} props.vets
 * @param {Function} props.onClose
 * @param {Function} [props.onUpdated]
 */
function EditAppointmentModal({
    isOpen,
    appointment,
    pets,
    vets,
    onClose,
    onUpdated,
}) {
    const toast = useToast();
    const formId = useId();

    const [form, setForm] = useState(() =>
        appointment ? toForm(appointment) : null
    );
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [freeSlots, setFreeSlots] = useState([]);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [availabilityError, setAvailabilityError] = useState('');

    useEffect(() => {
        if (!isOpen || !appointment) return;

        setForm(toForm(appointment));
        setErrors({});
        setSaving(false);
        setFreeSlots([]);
        setAvailabilityError('');
    }, [isOpen, appointment]);

    useEffect(() => {
        if (!isOpen || !form?.vetId || !form?.date) {
            setFreeSlots([]);
            setLoadingSlots(false);
            setAvailabilityError('');
            return;
        }

        let cancelled = false;

        const loadAvailability = async () => {
            setLoadingSlots(true);
            setAvailabilityError('');
            setFreeSlots([]);

            const sameVet =
                Number(form.vetId) === Number(appointment.veterinarianId);
            const sameDate = form.date === appointment.date;
            const durationMinutes = Number(form.durationMinutes) || 30;

            try {
                const slots = await getAvailability(
                    form.vetId,
                    form.date,
                    {
                        durationMinutes,
                        excludeAppointmentId:
                            sameVet && sameDate
                                ? appointment.id
                                : undefined,
                    }
                );

                if (cancelled) return;

                setFreeSlots(slots);
                setForm((current) => ({
                    ...current,
                    time: slots.includes(current.time)
                        ? current.time
                        : '',
                }));
            } catch (err) {
                if (cancelled) return;

                setAvailabilityError(
                    err.message || 'No se pudieron consultar los horarios.'
                );
            } finally {
                if (!cancelled) setLoadingSlots(false);
            }
        };

        loadAvailability();

        return () => {
            cancelled = true;
        };
    }, [
        isOpen,
        form?.vetId,
        form?.date,
        form?.durationMinutes,
        appointment,
    ]);

    const petOptions = useMemo(
        () =>
            pets
                .filter((pet) => pet.active !== false)
                .map((pet) => ({
                    value: String(pet.id),
                    label: pet.name,
                })),
        [pets]
    );

    const vetOptions = useMemo(
        () =>
            vets
                .filter((vet) => vet.active !== false)
                .map((vet) => ({
                    value: String(vet.id),
                    label: `Dr. ${vet.firstName} ${vet.lastName}`,
                })),
        [vets]
    );

    const updateField = (field) => (event) => {
        const { value } = event.target;

        setForm((current) => ({ ...current, [field]: value }));
        setErrors((current) => ({ ...current, [field]: '' }));
    };

    const handleVetChange = (event) => {
        const vetId = event.target.value;

        setForm((current) => ({
            ...current,
            vetId,
            time: '',
        }));
        setErrors((current) => ({ ...current, vetId: '', time: '' }));
    };

    const handleDateChange = (event) => {
        setForm((current) => ({
            ...current,
            date: event.target.value,
            time: '',
        }));
        setErrors((current) => ({ ...current, date: '', time: '' }));
    };

    const validate = () => {
        const nextErrors = {};

        if (!form.petId) nextErrors.petId = 'Elegí la mascota.';
        if (!form.vetId) nextErrors.vetId = 'Elegí el veterinario.';
        if (!form.date) nextErrors.date = 'Elegí la fecha.';

        if (!form.time) {
            nextErrors.time = 'Elegí un horario libre.';
        } else if (!freeSlots.includes(form.time)) {
            nextErrors.time = 'Ese horario ya no está disponible.';
        }

        if (loadingSlots || availabilityError) {
            nextErrors.time = 'No se pudo verificar la disponibilidad.';
        }

        const duration = Number(form.durationMinutes);

        if (
            !Number.isInteger(duration) ||
            duration < 30 ||
            duration > 510 ||
            duration % 30 !== 0
        ) {
            nextErrors.durationMinutes =
                'La duración debe ser múltiplo de 30 entre 30 y 510 minutos.';
        }

        if (!form.reason.trim()) {
            nextErrors.reason = 'Ingresá el motivo del turno.';
        }

        if (form.amount === '') {
            nextErrors.amount = 'Ingresá el importe.';
        } else if (
            Number.isNaN(Number(form.amount)) ||
            Number(form.amount) < 0
        ) {
            nextErrors.amount =
                'El importe debe ser un número mayor o igual a 0.';
        }

        return nextErrors;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (saving || !appointment || !form) return;

        const validationErrors = validate();

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setSaving(true);

        try {
            const updated = await replaceAppointment(appointment.id, {
                petId: Number(form.petId),
                veterinarianId: Number(form.vetId),
                treatmentId: appointment.treatmentId ?? null,
                date: form.date,
                time: form.time,
                durationMinutes: Number(form.durationMinutes),
                reason: form.reason.trim(),
                amount: Number(form.amount),
                notes: form.notes.trim() || null,
                status: appointment.status,
            });

            toast.success('Turno actualizado.');
            onUpdated?.(updated);
            onClose?.();
        } catch (err) {
            toast.error(err.message || 'No se pudo actualizar el turno.');
        } finally {
            setSaving(false);
        }
    };

    if (!appointment || !form) return null;

    const hasTreatment = appointment.treatmentId !== null;
    const handleClose = saving ? () => {} : onClose;

    return (
        <Modal
            isOpen={isOpen}
            title="Editar turno"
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
                        Guardar cambios
                    </Button>
                </>
            }
        >
            <p className="edit-appointment-modal__context">
                Turno de {formatDisplayDate(form.date)} a las {form.time}
                {hasTreatment
                    ? ' · Asociado a un tratamiento'
                    : ''}
            </p>

            <form
                id={formId}
                className="edit-appointment-modal__form"
                onSubmit={handleSubmit}
                noValidate
            >
                <Select
                    label="Mascota"
                    options={petOptions}
                    value={form.petId}
                    onChange={updateField('petId')}
                    placeholder="Elegí una mascota"
                    error={errors.petId}
                    disabled={hasTreatment}
                    data-autofocus
                />

                <Select
                    label="Veterinario"
                    options={vetOptions}
                    value={form.vetId}
                    onChange={handleVetChange}
                    placeholder="Elegí un veterinario"
                    error={errors.vetId}
                    disabled={hasTreatment}
                />

                <Input
                    label="Fecha"
                    type="date"
                    value={form.date}
                    onChange={handleDateChange}
                    error={errors.date}
                    required
                />

                <Select
                    label="Horario"
                    options={freeSlots.map((slot) => ({
                        value: slot,
                        label: formatSlotRange(slot, Number(form.durationMinutes)),
                    }))}
                    value={form.time}
                    onChange={updateField('time')}
                    placeholder={
                        !form.vetId || !form.date
                            ? 'Primero elegí veterinario y fecha'
                            : loadingSlots
                              ? 'Consultando horarios...'
                              : 'Elegí un horario libre'
                    }
                    disabled={
                        !form.vetId ||
                        !form.date ||
                        loadingSlots ||
                        freeSlots.length === 0
                    }
                    error={errors.time}
                />

                {availabilityError && (
                    <p className="edit-appointment-modal__notice">
                        {availabilityError}
                    </p>
                )}

                {!loadingSlots &&
                    !availabilityError &&
                    form.vetId &&
                    form.date &&
                    freeSlots.length === 0 && (
                        <p className="edit-appointment-modal__notice">
                            No hay horarios libres para ese veterinario en esa
                            fecha.
                        </p>
                    )}

                <Input
                    label="Duración (minutos)"
                    type="number"
                    min="30"
                    max="510"
                    step="30"
                    value={form.durationMinutes}
                    onChange={updateField('durationMinutes')}
                    error={errors.durationMinutes}
                    required
                />

                <div className="edit-appointment-modal__full">
                    <Input
                        label="Motivo"
                        value={form.reason}
                        onChange={updateField('reason')}
                        maxLength={255}
                        error={errors.reason}
                        required
                    />
                </div>

                <Input
                    label="Importe ($)"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.amount}
                    onChange={updateField('amount')}
                    error={errors.amount}
                    required
                />

                <div className="edit-appointment-modal__full">
                    <Textarea
                        label="Notas (opcional)"
                        value={form.notes}
                        onChange={updateField('notes')}
                        rows={3}
                        maxLength={2000}
                    />
                </div>

                {hasTreatment && (
                    <p className="edit-appointment-modal__notice edit-appointment-modal__full">
                        Este turno pertenece a un tratamiento. La mascota y el
                        veterinario no se pueden cambiar desde esta pantalla.
                    </p>
                )}
            </form>
        </Modal>
    );
}

export default EditAppointmentModal;
