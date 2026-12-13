
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth';
import { getPets } from '@/features/pets';
import { getUsers } from '@/features/users';
import {
    deleteAppointment,
    getAppointments,
    updateAppointment,
} from '../api';

import AppLayout from '@/components/AppLayout/AppLayout';
import Badge from '@/components/Badge/Badge';
import Button from '@/components/Button/Button';
import Card from '@/components/Card/Card';
import ConfirmDialog from '@/components/ConfirmDialog/ConfirmDialog';
import DeleteButton from '@/components/DeleteButton/DeleteButton';
import EditButton from '@/components/EditButton/EditButton';
import EmptyState from '@/components/EmptyState/EmptyState';
import PageHeader from '@/components/PageHeader/PageHeader';
import Spinner from '@/components/Spinner/Spinner';
import Table from '@/components/Table/Table';
import useToast from '@/components/Toast/useToast';
import CompleteAppointmentModal from './CompleteAppointmentModal';
import EditAppointmentModal from './EditAppointmentModal';
import './AppointmentActions.css';

const STATUS = {
    pending: { label: 'Pendiente', color: 'yellow' },
    confirmed: { label: 'Confirmado', color: 'blue' },
    completed: { label: 'Realizado', color: 'green' },
    cancelled: { label: 'Cancelado', color: 'red' },
};

const STATUS_PRIORITY = {
    pending: 0,
    confirmed: 1,
    completed: 2,
    cancelled: 3,
};

const compareAppointments = (a, b) => {
    const statusDiff =
        (STATUS_PRIORITY[a.status] ?? 99) -
        (STATUS_PRIORITY[b.status] ?? 99);

    if (statusDiff !== 0) {
        return statusDiff;
    }

    if (a.status === 'pending') {
        return (
            String(a.createdAt ?? '').localeCompare(
                String(b.createdAt ?? '')
            ) || Number(a.id) - Number(b.id)
        );
    }

    const dateCompare = `${a.date} ${a.time}`.localeCompare(
        `${b.date} ${b.time}`
    );

    if (a.status === 'completed' || a.status === 'cancelled') {
        return -dateCompare || Number(a.id) - Number(b.id);
    }

    return dateCompare || Number(a.id) - Number(b.id);
};

const SIDEBAR_ITEMS = [
    { href: '/home', label: 'Inicio' },
    { href: '/schedule', label: 'Mi agenda' },
    { href: '/appointments', label: 'Turnos', isActive: true },
    { href: '/treatments', label: 'Tratamientos' },
    { href: '/clients', label: 'Clientes y mascotas' },
    { href: '/payments', label: 'Pagos' },
    { href: '/profile', label: 'Mi perfil' },
];

function ReceptionistAppointmentsPage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const toast = useToast();

    const [appointments, setAppointments] = useState([]);
    const [pets, setPets] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [toConfirm, setToConfirm] = useState(null);
    const [toComplete, setToComplete] = useState(null);
    const [editingAppointment, setEditingAppointment] = useState(null);

    const loadData = useCallback(async () => {
        try {
            setLoading(true);

            const [appointmentsData, petsData, usersData] =
                await Promise.all([
                    getAppointments({
                        sort: 'createdAt',
                        order: 'asc',
                    }),
                    getPets(),
                    getUsers(),
                ]);

            setAppointments(appointmentsData);
            setPets(petsData);
            setUsers(usersData);
            setError('');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const getPetName = (petId) => {
        const pet = pets.find((item) => item.id === petId);
        return pet ? pet.name : 'Mascota no encontrada';
    };

    const getOwnerName = (petId) => {
        const pet = pets.find((item) => item.id === petId);
        if (!pet) return 'No disponible';

        const owner = users.find((item) => item.id === pet.ownerId);

        return owner
            ? `${owner.firstName} ${owner.lastName}`
            : 'No disponible';
    };

    const getVetName = (veterinarianId) => {
        const vet = users.find((item) => item.id === veterinarianId);

        return vet
            ? `Dr. ${vet.firstName} ${vet.lastName}`
            : 'Sin asignar';
    };

    const formatDate = (date) => {
        if (!date) return '-';

        return new Date(`${date}T00:00:00`).toLocaleDateString('es-AR');
    };

    const formatDateTime = (value) => {
        if (!value) return '-';

        const normalized = String(value).replace(' ', 'T');
        const date = new Date(normalized);

        if (Number.isNaN(date.getTime())) {
            return String(value);
        }

        return date.toLocaleString('es-AR', {
            dateStyle: 'short',
            timeStyle: 'short',
        });
    };

    const vets = users.filter((item) => item.role === 'veterinarian');

    const handleDelete = async (appointment) => {
        await deleteAppointment(appointment.id);
        setAppointments((currentAppointments) =>
            currentAppointments.filter(
                (item) => item.id !== appointment.id
            )
        );
        toast.success('Turno eliminado.');
    };

    const handleConfirm = async () => {
        if (!toConfirm) return;

        const current = toConfirm;
        setSaving(true);

        try {
            const updated = await updateAppointment(current.id, {
                status: 'confirmed',
            });

            setAppointments((currentAppointments) =>
                currentAppointments.map((appointment) =>
                    appointment.id === updated.id
                        ? { ...appointment, ...updated }
                        : appointment
                )
            );

            toast.success(`Turno de ${getPetName(current.petId)} confirmado.`);
            setToConfirm(null);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const columns = [
        {
            key: 'date',
            header: 'Fecha',
            render: (row) => formatDate(row.date),
        },
        {
            key: 'time',
            header: 'Hora',
        },
        {
            key: 'pet',
            header: 'Mascota',
            render: (row) => getPetName(row.petId),
        },
        {
            key: 'owner',
            header: 'Cliente',
            render: (row) => getOwnerName(row.petId),
        },
        {
            key: 'veterinarian',
            header: 'Veterinario',
            render: (row) => getVetName(row.veterinarianId),
        },
        {
            key: 'reason',
            header: 'Motivo',
        },
        {
            key: 'status',
            header: 'Estado',
            render: (row) => {
                const status = STATUS[row.status];

                return (
                    <Badge color={status?.color || 'gray'}>
                        {status?.label || row.status}
                    </Badge>
                );
            },
        },
        {
            key: 'requestedAt',
            header: 'Solicitado',
            render: (row) => formatDateTime(row.createdAt),
        },
        {
            key: 'actions',
            header: 'Acciones',
            render: (row) => (
                <div className="appointment-actions">
                    {row.status === 'pending' && (
                        <Button
                            size="sm"
                            className="appointment-actions__primary"
                            onClick={() => setToConfirm(row)}
                        >
                            Confirmar
                        </Button>
                    )}

                    {row.status === 'confirmed' && (
                        <Button
                            size="sm"
                            variant="secondary"
                            className="appointment-actions__primary"
                            onClick={() => setToComplete(row)}
                        >
                            Marcar realizado
                        </Button>
                    )}

                    {(row.status === 'pending' ||
                        row.status === 'confirmed') && (
                        <EditButton
                            onClick={() => setEditingAppointment(row)}
                            iconOnly={true}
                        />
                    )}

                    <DeleteButton
                        title="Eliminar turno"
                        message={`Se eliminará el turno de ${getPetName(
                            row.petId
                        )} del ${formatDate(row.date)} a las ${
                            row.time
                        }. También se eliminarán los pagos asociados.`}
                        onConfirm={() => handleDelete(row)}
                        iconOnly={true}
                    />
                </div>
            ),
        },
    ];

    const sortedAppointments = [...appointments].sort(compareAppointments);

    if (loading) {
        return (
            <AppLayout
                sidebarItems={SIDEBAR_ITEMS}
                userName={`${user.firstName} ${user.lastName}`}
                roleLabel="Recepción"
                roleColor="yellow"
                onLogout={handleLogout}
            >
                <Spinner />
            </AppLayout>
        );
    }

    return (
        <AppLayout
            sidebarItems={SIDEBAR_ITEMS}
            userName={`${user.firstName} ${user.lastName}`}
            roleLabel="Recepción"
            roleColor="yellow"
            onLogout={handleLogout}
        >
            <div className="reception-appointments">
                <PageHeader
                    title="Turnos"
                    subtitle="Consultá y gestioná los turnos de los clientes."
                />

                <Card>
                    {error ? (
                        <EmptyState
                            title="No se pudieron cargar los turnos"
                            message={error}
                            action={
                                <Button onClick={loadData}>
                                    Reintentar
                                </Button>
                            }
                        />
                    ) : (
                        <Table
                            columns={columns}
                            data={sortedAppointments}
                        />
                    )}
                </Card>
            </div>

            <ConfirmDialog
                isOpen={Boolean(toConfirm)}
                title="Confirmar turno"
                message={
                    toConfirm
                        ? `El turno de ${getPetName(toConfirm.petId)} del ${formatDate(toConfirm.date)} a las ${toConfirm.time} quedará confirmado.`
                        : ''
                }
                confirmLabel={saving ? 'Confirmando…' : 'Confirmar turno'}
                onConfirm={handleConfirm}
                onCancel={() => setToConfirm(null)}
            />

            <CompleteAppointmentModal
                isOpen={Boolean(toComplete)}
                appointment={toComplete}
                petName={
                    toComplete ? getPetName(toComplete.petId) : ''
                }
                onClose={() => setToComplete(null)}
                onCompleted={(updated) => {
                    setAppointments((currentAppointments) =>
                        currentAppointments.map((appointment) =>
                            appointment.id === updated.id
                                ? { ...appointment, ...updated }
                                : appointment
                        )
                    );
                }}
            />

            <EditAppointmentModal
                isOpen={Boolean(editingAppointment)}
                appointment={editingAppointment}
                pets={pets}
                vets={vets}
                onClose={() => setEditingAppointment(null)}
                onUpdated={(updated) => {
                    setAppointments((currentAppointments) =>
                        currentAppointments.map((appointment) =>
                            appointment.id === updated.id
                                ? { ...appointment, ...updated }
                                : appointment
                        )
                    );
                }}
            />
        </AppLayout>
    );
}

export default ReceptionistAppointmentsPage;
