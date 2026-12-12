import { useEffect, useId, useState } from 'react';

import Button from '@/components/Button/Button';
import Modal from '@/components/Modal/Modal';
import Textarea from '@/components/Textarea/Textarea';
import useToast from '@/components/Toast/useToast';
import { updateAppointment } from '../api';
import './CompleteAppointmentModal.css';

const formatDate = (value) => {
    if (!value) return '-';

    return new Date(`${value}T00:00:00`).toLocaleDateString('es-AR');
};

/**
 * Modal para marcar un turno confirmado como realizado.
 *
 * El dominio exige notas para completar el turno.
 *
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {object|null} props.appointment
 * @param {string} [props.petName]
 * @param {Function} props.onClose
 * @param {Function} [props.onCompleted]
 */
function CompleteAppointmentModal({
    isOpen,
    appointment,
    petName,
    onClose,
    onCompleted,
}) {
    const toast = useToast();
    const formId = useId();
    const [notes, setNotes] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!isOpen) return;

        setNotes('');
        setError('');
        setSaving(false);
    }, [isOpen, appointment?.id]);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!appointment || saving) return;

        if (!notes.trim()) {
            setError(
                'Escribí las notas de la atención para poder marcar el turno como realizado.'
            );
            return;
        }

        setSaving(true);

        try {
            const updated = await updateAppointment(appointment.id, {
                status: 'completed',
                notes: notes.trim(),
            });

            toast.success(
                `Turno de ${petName || 'la mascota'} marcado como realizado.`
            );
            onCompleted?.(updated);
            onClose?.();
        } catch (err) {
            setError(err.message || 'No se pudo completar el turno.');
        } finally {
            setSaving(false);
        }
    };

    if (!appointment) return null;

    const date = appointment.date ?? appointment.appointmentDate;
    const time = appointment.time ?? appointment.appointmentTime;

    return (
        <Modal
            isOpen={isOpen}
            title="Marcar turno como realizado"
            onClose={onClose}
            footer={
                <>
                    <Button
                        variant="secondary"
                        onClick={onClose}
                        disabled={saving}
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        form={formId}
                        loading={saving}
                    >
                        Marcar realizado
                    </Button>
                </>
            }
        >
            <p className="complete-appointment-modal__context">
                ¿Confirmás que el turno de {petName || 'la mascota'} del{' '}
                {formatDate(date)} a las {time} ya se realizó?
            </p>

            <form
                id={formId}
                className="complete-appointment-modal__form"
                onSubmit={handleSubmit}
                noValidate
            >
                <Textarea
                    label="Notas de la atención"
                    value={notes}
                    onChange={(event) => {
                        setNotes(event.target.value);
                        setError('');
                    }}
                    rows={5}
                    maxLength={2000}
                    error={error}
                    required
                    data-autofocus
                />
            </form>
        </Modal>
    );
}

export default CompleteAppointmentModal;
