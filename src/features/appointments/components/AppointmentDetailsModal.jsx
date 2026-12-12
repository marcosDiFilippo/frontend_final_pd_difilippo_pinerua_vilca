import Modal from '@/components/Modal/Modal';
import Button from '@/components/Button/Button';

const STATUS = {
    pending: 'Pendiente',
    confirmed: 'Confirmado',
    completed: 'Realizado',
    cancelled: 'Cancelado',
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

function AppointmentDetailsModal({
    appointment,
    pet,
    owner,
    veterinarian,
    treatment,
    onClose,
}) {
    if (!appointment) return null;

    const time = appointment.time
        ? String(appointment.time).slice(0, 5)
        : '—';

    return (
        <Modal
            isOpen={Boolean(appointment)}
            title="Detalles del turno"
            onClose={onClose}
            footer={
                <Button variant="secondary" onClick={onClose}>
                    Cerrar
                </Button>
            }
        >
            <div className="appointment-details">
                <p>
                    <strong>Estado:</strong>{' '}
                    {STATUS[appointment.status] || 'Sin estado'}
                </p>

                <p>
                    <strong>Fecha:</strong> {formatDate(appointment.date)}
                </p>

                <p>
                    <strong>Horario:</strong> {time}
                </p>

                <p>
                    <strong>Mascota:</strong> {pet?.name || 'Sin datos'}
                </p>

                <p>
                    <strong>Especie:</strong>{' '}
                    {SPECIES[pet?.species] || 'Sin datos'}
                </p>

                <p>
                    <strong>Sexo:</strong> {SEX[pet?.sex] || 'Sin datos'}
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
        </Modal>
    );
}

export default AppointmentDetailsModal;
