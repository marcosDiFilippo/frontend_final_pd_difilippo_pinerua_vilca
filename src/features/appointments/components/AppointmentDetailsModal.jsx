import { useState } from 'react';

import Badge from '@/components/Badge/Badge';
import Button from '@/components/Button/Button';
import DeleteButton from '@/components/DeleteButton/DeleteButton';
import Modal from '@/components/Modal/Modal';
import './AppointmentDetailsModal.css';

const STATUS = {
    pending: { label: 'Pendiente', color: 'yellow' },
    confirmed: { label: 'Confirmado', color: 'blue' },
    completed: { label: 'Realizado', color: 'green' },
    cancelled: { label: 'Cancelado', color: 'red' },
};

const SPECIES = {
    dog: 'Perro',
    cat: 'Gato',
    bird: 'Ave',
    rodent: 'Roedor',
    other: 'Otro',
};

const SEX = {
    male: 'Macho',
    female: 'Hembra',
};

const formatDate = (date) => {
    if (!date) return '—';

    const [year, month, day] = String(date).split('-');
    if (!year || !month || !day) return date;

    return `${day}/${month}/${year}`;
};

const formatAmount = (amount) => {
    if (amount === null || amount === undefined || amount === '') {
        return 'No especificado';
    }

    return Number(amount).toLocaleString('es-AR', {
        style: 'currency',
        currency: 'ARS',
    });
};

/**
 * Modal de detalle de un turno con acciones según su estado.
 *
 * @param {object} props
 * @param {object|null} props.appointment
 * @param {object|null} props.pet
 * @param {object|null} props.owner
 * @param {object|null} props.veterinarian
 * @param {object|null} props.treatment
 * @param {boolean} [props.canManage=true]
 * @param {Function} props.onClose
 * @param {Function} [props.onConfirm]
 * @param {Function} [props.onComplete]
 * @param {Function} [props.onEdit]
 * @param {Function} [props.onDelete]
 * @param {Function} [props.onViewTreatment]
 */
function AppointmentDetailsModal({
    appointment,
    pet,
    owner,
    veterinarian,
    treatment,
    canManage = true,
    onClose,
    onConfirm,
    onComplete,
    onEdit,
    onDelete,
    onViewTreatment,
}) {
    const [busyAction, setBusyAction] = useState(null);

    if (!appointment) return null;

    const runAction = async (key, action) => {
        if (!action || busyAction) return;

        setBusyAction(key);

        try {
            await action();
        } catch {
            // El contenedor muestra el error correspondiente.
        } finally {
            setBusyAction(null);
        }
    };

    const time = appointment.time
        ? String(appointment.time).slice(0, 5)
        : '—';
    const status = STATUS[appointment.status] || {
        label: appointment.status || 'Sin estado',
        color: 'gray',
    };
    const canConfirm =
        canManage && appointment.status === 'pending' && onConfirm;
    const canComplete =
        canManage && appointment.status === 'confirmed' && onComplete;
    const canEdit =
        canManage &&
        ['pending', 'confirmed'].includes(appointment.status) &&
        onEdit;
    const canDelete = canManage && onDelete;
    const handleClose = busyAction ? () => {} : onClose;
    const isBusy = Boolean(busyAction);

    return (
        <Modal
            isOpen={Boolean(appointment)}
            title="Detalles del turno"
            onClose={handleClose}
            footer={
                <div className="appointment-details__actions">
                    {canConfirm && (
                        <Button
                            size="sm"
                            loading={busyAction === 'confirm'}
                            disabled={isBusy && busyAction !== 'confirm'}
                            onClick={() =>
                                runAction('confirm', onConfirm)
                            }
                        >
                            Confirmar
                        </Button>
                    )}

                    {canComplete && (
                        <Button
                            size="sm"
                            loading={busyAction === 'complete'}
                            disabled={isBusy && busyAction !== 'complete'}
                            onClick={() =>
                                runAction('complete', onComplete)
                            }
                        >
                            Marcar realizado
                        </Button>
                    )}

                    {canEdit && (
                        <Button
                            size="sm"
                            variant="edit"
                            onClick={onEdit}
                            disabled={isBusy}
                        >
                            Editar
                        </Button>
                    )}

                    {treatment && onViewTreatment && (
                        <Button
                            size="sm"
                            variant="secondary"
                            onClick={onViewTreatment}
                            disabled={isBusy}
                        >
                            Ver tratamiento
                        </Button>
                    )}

                    {canDelete && (
                        <DeleteButton
                            title="Eliminar turno"
                            message={`Se eliminará el turno de ${
                                pet?.name || 'la mascota'
                            } del ${formatDate(appointment.date)} a las ${time}. También se eliminarán los pagos asociados.`}
                            onConfirm={onDelete}
                            disabled={isBusy}
                        />
                    )}

                    <Button
                        size="sm"
                        variant="secondary"
                        onClick={handleClose}
                        disabled={isBusy}
                    >
                        Cerrar
                    </Button>
                </div>
            }
        >
            <div className="appointment-details">
                <div className="appointment-details__status">
                    <span>Estado</span>
                    <Badge color={status.color}>{status.label}</Badge>
                </div>

                <div className="appointment-details__grid">
                    <p>
                        <strong>Fecha:</strong> {formatDate(appointment.date)}
                    </p>
                    <p>
                        <strong>Horario:</strong> {time}
                    </p>
                    <p>
                        <strong>Duración:</strong>{' '}
                        {appointment.durationMinutes || 30} minutos
                    </p>
                    <p>
                        <strong>Mascota:</strong>{' '}
                        {pet?.name || 'Sin datos'}
                    </p>
                    <p>
                        <strong>Especie:</strong>{' '}
                        {SPECIES[pet?.species] || 'Sin datos'}
                    </p>
                    <p>
                        <strong>Sexo:</strong>{' '}
                        {SEX[pet?.sex] || 'Sin datos'}
                    </p>
                    <p>
                        <strong>Propietario:</strong>{' '}
                        {owner
                            ? `${owner.firstName} ${owner.lastName}`
                            : 'Sin datos'}
                    </p>
                    <p>
                        <strong>Veterinario:</strong>{' '}
                        {veterinarian
                            ? `${veterinarian.firstName} ${veterinarian.lastName}`
                            : 'Sin datos'}
                    </p>
                    <p>
                        <strong>Tratamiento:</strong>{' '}
                        {treatment?.name || 'Consulta sin tratamiento'}
                    </p>
                    <p>
                        <strong>Motivo:</strong>{' '}
                        {appointment.reason || 'Sin motivo registrado'}
                    </p>
                    <p>
                        <strong>Importe:</strong>{' '}
                        {formatAmount(appointment.amount)}
                    </p>
                    <p>
                        <strong>Notas:</strong>{' '}
                        {appointment.notes || 'Sin notas'}
                    </p>
                </div>
            </div>
        </Modal>
    );
}

export default AppointmentDetailsModal;
