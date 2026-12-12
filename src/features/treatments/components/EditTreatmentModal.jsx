
import { useEffect, useId, useState } from 'react';

import Button from '@/components/Button/Button';
import Input from '@/components/Input/Input';
import Modal from '@/components/Modal/Modal';
import Textarea from '@/components/Textarea/Textarea';
import useToast from '@/components/Toast/useToast';
import { updateTreatment } from '../api';

function EditTreatmentModal({
    isOpen,
    treatment,
    onClose,
    onUpdated,
}) {
    const toast = useToast();
    const formId = useId();

    const [form, setForm] = useState({
        name: '',
        notes: '',
        totalSessions: '',
        startDate: '',
    });

    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!isOpen || !treatment) return;

        setForm({
            name: treatment.name ?? '',
            notes: treatment.notes ?? '',
            totalSessions: String(treatment.totalSessions ?? ''),
            startDate: String(treatment.startDate ?? '').slice(0, 10),
        });

        setErrors({});
        setSaving(false);
    }, [isOpen, treatment]);

    const updateField = (field) => (event) => {
        const value = event.target.value;

        setForm((current) => ({
            ...current,
            [field]: value,
        }));

        setErrors((current) => ({
            ...current,
            [field]: '',
        }));
    };

    const validate = () => {
        const nextErrors = {};

        const name = form.name.trim();
        const notes = form.notes.trim();
        const totalSessions = Number(form.totalSessions);

        if (!name) {
            nextErrors.name = 'Ingresá el nombre del tratamiento.';
        } else if (name.length > 150) {
            nextErrors.name = 'El nombre no puede superar los 150 caracteres.';
        }

        if (notes.length > 2000) {
            nextErrors.notes = 'Las observaciones no pueden superar los 2000 caracteres.';
        }

        if (
            !Number.isInteger(totalSessions) ||
            totalSessions <= 0
        ) {
            nextErrors.totalSessions = 'Ingresá una cantidad entera mayor a cero.';
        } else {
            const minimumSessions =
                Number(treatment.completedSessions ?? 0) +
                Number(treatment.scheduledSessions ?? 0);

            if (totalSessions < minimumSessions) {
                nextErrors.totalSessions =
                    `La cantidad no puede ser menor a ${minimumSessions}, porque hay sesiones realizadas o agendadas.`;
            }
        }

        if (!form.startDate) {
            nextErrors.startDate = 'Seleccioná la fecha de inicio.';
        } else if (!/^\d{4}-\d{2}-\d{2}$/.test(form.startDate)) {
            nextErrors.startDate = 'Ingresá una fecha válida.';
        }

        return nextErrors;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!treatment || saving) return;

        const validationErrors = validate();

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setSaving(true);

        try {
            const updated = await updateTreatment(treatment.id, {
                name: form.name.trim(),
                notes: form.notes.trim() || null,
                totalSessions: Number(form.totalSessions),
                startDate: form.startDate,
            });

            toast.success('Tratamiento actualizado.');
            onUpdated?.(updated);
            onClose?.();
        } catch (err) {
            toast.error(
                err.message || 'No se pudo actualizar el tratamiento.'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleClose = saving ? () => {} : onClose;

    if (!treatment) return null;

    return (
        <Modal
            isOpen={isOpen}
            title="Editar tratamiento"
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
            <form
                id={formId}
                onSubmit={handleSubmit}
                noValidate
            >
                <Input
                    label="Nombre del tratamiento"
                    value={form.name}
                    onChange={updateField('name')}
                    maxLength={150}
                    error={errors.name}
                    required
                    data-autofocus
                />

                <Textarea
                    label="Observaciones"
                    value={form.notes}
                    onChange={updateField('notes')}
                    rows={4}
                    maxLength={2000}
                    error={errors.notes}
                />

                <Input
                    label="Cantidad total de sesiones"
                    type="number"
                    min="1"
                    step="1"
                    value={form.totalSessions}
                    onChange={updateField('totalSessions')}
                    error={errors.totalSessions}
                    required
                />

                <Input
                    label="Fecha de inicio"
                    type="date"
                    value={form.startDate}
                    onChange={updateField('startDate')}
                    error={errors.startDate}
                    required
                />
            </form>
        </Modal>
    );
}

export default EditTreatmentModal;
