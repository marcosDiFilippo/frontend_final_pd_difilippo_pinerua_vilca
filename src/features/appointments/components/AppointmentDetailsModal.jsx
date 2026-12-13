import { useState } from 'react';

import Badge from '@/components/Badge/Badge';
import Button from '@/components/Button/Button';
import DeleteButton from '@/components/DeleteButton/DeleteButton';
import EditButton from '@/components/EditButton/EditButton';
import Modal from '@/components/Modal/Modal';
import { addMinutesToTime, formatSlotRange } from '../utils';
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
    if (!date) return 'Sin fecha';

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

    const date = appointment.date ?? appointment.appointmentDate;
    const timeValue = appointment.time ?? appointment.appointmentTime;
    const time = timeValue ? String(timeValue).slice(0, 5) : '—';
    const durationMinutes = Number(appointment.durationMinutes) || 30;
    const endTime =
        time === '—' ? '—' : addMinutesToTime(time, durationMinutes);
    const rangeLabel =
        time === '—' ? 'Sin horario' : formatSlotRange(time, durationMinutes);
    const status = STATUS[appointment.status] || {
        label: appointment.status || 'Sin estado',
        color: 'gray',
    };
    const petName = pet?.name || 'Mascota';
    const ownerName = owner
        ? `${owner.firstName} ${owner.lastName}`.trim()
        : 'Sin datos';
    const veterinarianName = veterinarian
        ? `${veterinarian.firstName} ${veterinarian.lastName}`.trim()
        : 'Sin datos';
    const notes = appointment.notes?.trim();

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
            size="lg"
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
                        <EditButton
                            onClick={onEdit}
                            disabled={isBusy}
                        />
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
                            message={`Se eliminará el turno de ${petName} del ${formatDate(
                                date
                            )} a las ${time}. También se eliminarán los pagos asociados.`}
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
                <div className="appointment-details__summary">
                    <div className="appointment-details__summary-main">
                        <span className="appointment-details__eyebrow">
                            Turno
                        </span>
                        <p className="appointment-details__summary-title">
                            {petName}
                        </p>
                        <p className="appointment-details__summary-meta">
                            {formatDate(date)} · {rangeLabel}
                        </p>
                    </div>

                    <Badge color={status.color}>{status.label}</Badge>
                </div>

                <div className="appointment-details__grid">
                    <section className="appointment-details__group">
                        <h3 className="appointment-details__group-title">
                            Mascota
                        </h3>
                        <dl className="appointment-details__fields">
                            <div>
                                <dt>Especie</dt>
                                <dd>
                                    {SPECIES[pet?.species] || 'Sin datos'}
                                </dd>
                            </div>
                            <div>
                                <dt>Raza</dt>
                                <dd>{pet?.breed || 'Sin datos'}</dd>
                            </div>
                            <div>
                                <dt>Sexo</dt>
                                <dd>{SEX[pet?.sex] || 'Sin datos'}</dd>
                            </div>
                            <div>
                                <dt>Propietario</dt>
                                <dd>{ownerName}</dd>
                            </div>
                        </dl>
                    </section>

                    <section className="appointment-details__group">
                        <h3 className="appointment-details__group-title">
                            Horario
                        </h3>
                        <dl className="appointment-details__fields">
                            <div>
                                <dt>Fecha</dt>
                                <dd>{formatDate(date)}</dd>
                            </div>
                            <div>
                                <dt>Inicio</dt>
                                <dd>{time}</dd>
                            </div>
                            <div>
                                <dt>Fin</dt>
                                <dd>{endTime}</dd>
                            </div>
                            <div>
                                <dt>Duración</dt>
                                <dd>{durationMinutes} minutos</dd>
                            </div>
                        </dl>
                    </section>

                    <section className="appointment-details__group">
                        <h3 className="appointment-details__group-title">
                            Atención
                        </h3>
                        <dl className="appointment-details__fields">
                            <div>
                                <dt>Veterinario</dt>
                                <dd>{veterinarianName}</dd>
                            </div>
                            <div>
                                <dt>Tratamiento</dt>
                                <dd>
                                    {treatment?.name ||
                                        'Consulta sin tratamiento'}
                                </dd>
                            </div>
                            <div>
                                <dt>Motivo</dt>
                                <dd>
                                    {appointment.reason ||
                                        'Sin motivo registrado'}
                                </dd>
                            </div>
                            <div>
                                <dt>Importe</dt>
                                <dd>{formatAmount(appointment.amount)}</dd>
                            </div>
                        </dl>
                    </section>
                </div>

                <section className="appointment-details__notes">
                    <h3 className="appointment-details__notes-title">
                        Notas
                    </h3>
                    <p
                        className={`appointment-details__notes-text${
                            notes
                                ? ''
                                : ' appointment-details__notes-text--empty'
                        }`}
                    >
                        {notes || 'Sin notas registradas.'}
                    </p>
                </section>
            </div>
        </Modal>
    );
}

export default AppointmentDetailsModal;
