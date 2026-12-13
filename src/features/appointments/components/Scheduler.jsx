import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FullCalendar, { useCalendarController } from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import timeGridPlugin from '@fullcalendar/react/timegrid';
import interactionPlugin from '@fullcalendar/react/interaction';
import classicTheme from '@fullcalendar/react/themes/classic';
import esLocale from '@fullcalendar/react/locales/es';
import { useAuth } from '@/features/auth';
import { getPets } from '@/features/pets';
import { getUsers } from '@/features/users';
import { getTreatments } from '@/features/treatments';
import {
    deleteAppointment,
    getAppointments,
    updateAppointment,
} from '../api';
import { TIME_SLOTS } from '../utils';
import { toISODate } from '@/utils/dates';
import AppLayout from '@/components/AppLayout/AppLayout';
import Button from '@/components/Button/Button';
import Card from '@/components/Card/Card';
import EmptyState from '@/components/EmptyState/EmptyState';
import Input from '@/components/Input/Input';
import PageHeader from '@/components/PageHeader/PageHeader';
import Select from '@/components/Select/Select';
import Spinner from '@/components/Spinner/Spinner';
import useToast from '@/components/Toast/useToast';
import NewAppointmentModal from './NewAppointmentModal';
import AppointmentDetailsModal from './AppointmentDetailsModal';
import CompleteAppointmentModal from './CompleteAppointmentModal';
import EditAppointmentModal from './EditAppointmentModal';
import '@fullcalendar/react/skeleton.css';
import '@fullcalendar/react/themes/classic/theme.css';
import '@fullcalendar/react/themes/classic/palette.css';
import './Scheduler.css';

const STATUS = {
    pending: { label: 'Pendiente', initial: 'P', tone: 'warning' },
    confirmed: { label: 'Confirmado', initial: 'C', tone: 'info' },
    completed: { label: 'Realizado', initial: 'R', tone: 'success' },
    cancelled: { label: 'Cancelado', initial: 'X', tone: 'danger' },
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

const VIEW_OPTIONS = [
    { id: 'timeGridDay', label: 'Día' },
    { id: 'timeGridWeek', label: 'Semana' },
    { id: 'dayGridMonth', label: 'Mes' },
];

const BUSINESS_HOURS = {
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    startTime: '09:00',
    endTime: '18:00',
};

const OPEN_STATUSES = ['pending', 'confirmed'];

const VET_SIDEBAR = [
    { href: '/home', label: 'Inicio' },
    { href: '/schedule', label: 'Mi agenda', isActive: true },
    { href: '/treatments', label: 'Tratamientos' },
    { href: '/pets', label: 'Mascotas' },
    { href: '/history', label: 'Historial clínico' },
    { href: '/profile', label: 'Mi perfil' },
];

const RECEPTION_SIDEBAR = [
    { href: '/home', label: 'Inicio' },
    { href: '/schedule', label: 'Mi agenda', isActive: true },
    { href: '/appointments', label: 'Turnos' },
    { href: '/treatments', label: 'Tratamientos' },
    { href: '/clients', label: 'Clientes y mascotas' },
    { href: '/payments', label: 'Pagos' },
    { href: '/profile', label: 'Mi perfil' },
];

const SLOT_MINUTES = 30;

const MONTH_LONG = new Intl.DateTimeFormat('es', { month: 'long' });
const MONTH_SHORT = new Intl.DateTimeFormat('es', { month: 'short' });

const buildRangeTitle = (view) => {
    if (!view) return '';

    const start = view.currentStart;
    const end = new Date(view.currentEnd.getTime() - 1);

    if (view.type === 'timeGridDay') {
        return new Intl.DateTimeFormat('es', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        }).format(start);
    }

    if (view.type === 'dayGridMonth') {
        return `${MONTH_LONG.format(start)} de ${start.getFullYear()}`;
    }

    const sameMonth =
        start.getMonth() === end.getMonth() &&
        start.getFullYear() === end.getFullYear();

    if (sameMonth) {
        return `${start.getDate()} – ${end.getDate()} de ${MONTH_LONG.format(
            start
        )} de ${start.getFullYear()}`;
    }

    if (start.getFullYear() === end.getFullYear()) {
        return `${start.getDate()} ${MONTH_SHORT.format(
            start
        )} – ${end.getDate()} ${MONTH_SHORT.format(end)} de ${start.getFullYear()}`;
    }

    return `${start.getDate()} ${MONTH_SHORT.format(start)} ${start.getFullYear()} – ${end.getDate()} ${MONTH_SHORT.format(end)} ${end.getFullYear()}`;
};

const getInitialView = () =>
    typeof window !== 'undefined' &&
        window.matchMedia('(max-width: 767px)').matches
        ? 'timeGridDay'
        : 'timeGridWeek';

const pad = (value) => String(value).padStart(2, '0');

const toLocalISO = (date) =>
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:00`;

const buildEvent = (appointment, petById, userById) => {
    if (!appointment?.date || !appointment?.time) return null;

    const start = new Date(`${appointment.date}T${appointment.time}:00`);
    if (Number.isNaN(start.getTime())) return null;

    const durationMinutes = Number(appointment.durationMinutes) || SLOT_MINUTES;
    const end = new Date(start.getTime() + durationMinutes * 60 * 1000);
    const pet = petById.get(appointment.petId);
    const owner = pet ? userById.get(pet.ownerId) : undefined;
    const status = STATUS[appointment.status] ? appointment.status : 'pending';

    const petLine = [
        pet?.name ?? 'Mascota',
        SPECIES[pet?.species] ?? 'Especie sin datos',
        SEX[pet?.sex] ?? 'Sexo sin datos',
    ].join(' · ');

    const ownerName = owner
        ? `${owner.firstName} ${owner.lastName}`.trim()
        : 'Sin propietario';

    const reason = appointment.reason?.trim() || 'Sin motivo registrado';

    return {
        id: String(appointment.id),
        title: petLine,
        start: toLocalISO(start),
        end: toLocalISO(end),
        allDay: false,
        editable: OPEN_STATUSES.includes(status),
        className: `scheduler-event scheduler-event--${status}`,
        extendedProps: {
            status,
            petLine,
            ownerName,
            reason,
            tooltip: `${petLine}\n${ownerName}\n${reason}`,
        },
    };
};

/**
 * Contenido personalizado de cada turno.
 *
 * En Día/Semana se muestran las tres líneas pedidas y la inicial del estado
 * arriba a la derecha. En Mes se usa una fila compacta con tooltip.
 */
function renderEventContent(info) {
    const { status, petLine, ownerName, reason, tooltip } =
        info.event.extendedProps;
    const meta = STATUS[status] ?? STATUS.pending;

    if (info.view.type === 'dayGridMonth') {
        return (
            <span className="scheduler-event__month" title={tooltip}>
                <span
                    className={`scheduler-event__dot scheduler-event__dot--${status}`}
                    aria-hidden="true"
                />
                <span className="scheduler-event__month-pet">{petLine}</span>
                <span className="scheduler-event__month-initial">
                    {meta.initial}
                </span>
                <span className="sr-only">{meta.label}</span>
            </span>
        );
    }

    return (
        <div className="scheduler-event__body" title={tooltip}>
            <span className="scheduler-event__status" aria-hidden="true">
                {meta.initial}
            </span>
            <span className="scheduler-event__line scheduler-event__line--pet">
                {petLine}
            </span>
            <span className="scheduler-event__line">{ownerName}</span>
            <span className="scheduler-event__line scheduler-event__line--reason">
                {reason}
            </span>
            <span className="sr-only">{meta.label}</span>
        </div>
    );
}

function Scheduler() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const controller = useCalendarController();
    const toast = useToast();

    const isVeterinarian = user?.role === 'veterinarian';
    const isReceptionist = user?.role === 'receptionist';

    const [initialView] = useState(getInitialView);
    const [appointments, setAppointments] = useState([]);
    const [pets, setPets] = useState([]);
    const [users, setUsers] = useState([]);
    const [treatments, setTreatments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const [vetFilter, setVetFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [calendarState, setCalendarState] = useState({
        title: '',
        viewType: initialView,
        start: null,
        end: null,
    });
    const [periodOpen, setPeriodOpen] = useState(false);
    const [periodDate, setPeriodDate] = useState(() => toISODate(new Date()));
    const [newAppointment, setNewAppointment] = useState(null);
    const periodRef = useRef(null);
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [editingAppointment, setEditingAppointment] = useState(null);
    const [completingAppointment, setCompletingAppointment] = useState(null);

    const fetchData = useCallback(async () => {
        const [nextAppointments, nextPets, nextUsers, nextTreatments] =
            await Promise.all([
                getAppointments(),
                getPets(),
                getUsers(),
                getTreatments(),
            ]);

        setAppointments(nextAppointments);
        setPets(nextPets);
        setUsers(nextUsers);
        setTreatments(nextTreatments);
    }, []);

    const loadData = useCallback(async () => {
        setLoading(true);
        setLoadError('');

        try {
            await fetchData();
        } catch {
            setLoadError('No se pudo cargar la agenda. Intentá nuevamente.');
        } finally {
            setLoading(false);
        }
    }, [fetchData]);

    const refreshData = useCallback(
        async ({ notify = false } = {}) => {
            setRefreshing(true);

            try {
                await fetchData();

                if (notify) toast.success('Agenda actualizada.');
            } catch (err) {
                toast.error(
                    err.message || 'No se pudo actualizar la agenda.'
                );
            } finally {
                setRefreshing(false);
            }
        },
        [fetchData, toast]
    );

    useEffect(() => {
        loadData();
    }, [loadData]);

    useEffect(() => {
        if (!periodOpen) return undefined;

        const handlePointerDown = (event) => {
            if (periodRef.current && !periodRef.current.contains(event.target)) {
                setPeriodOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') setPeriodOpen(false);
        };

        document.addEventListener('pointerdown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('pointerdown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [periodOpen]);

    const petById = useMemo(
        () => new Map(pets.map((pet) => [pet.id, pet])),
        [pets]
    );

    const userById = useMemo(
        () => new Map(users.map((item) => [item.id, item])),
        [users]
    );

    const vetOptions = useMemo(() => {
        const options = [
            { value: 'all', label: 'Todos los veterinarios' },
        ];

        users
            .filter(
                (item) =>
                    item.role === 'veterinarian' && item.active !== false
            )
            .forEach((item) => {
                options.push({
                    value: String(item.id),
                    label: `Dr. ${item.firstName} ${item.lastName}`,
                });
            });

        return options;
    }, [users]);
    const vets = useMemo(
        () =>
            users.filter(
                (item) =>
                    item.role === 'veterinarian' && item.active !== false
            ),
        [users]
    );

    const treatmentById = useMemo(
        () => new Map(treatments.map((treatment) => [treatment.id, treatment])),
        [treatments]
    );

    const scopedAppointments = useMemo(() => {
        if (!user) return [];

        if (isReceptionist) {
            if (vetFilter === 'all') return appointments;

            return appointments.filter(
                (appointment) =>
                    Number(appointment.veterinarianId) === Number(vetFilter)
            );
        }

        if (isVeterinarian) {
            return appointments.filter(
                (appointment) =>
                    Number(appointment.veterinarianId) ===
                    Number(user.id)
            );
        }

        return [];
    }, [appointments, isReceptionist, isVeterinarian, user, vetFilter]);

    const searchedAppointments = useMemo(() => {
        const term = search.trim().toLowerCase();

        if (!term) return scopedAppointments;

        return scopedAppointments.filter((appointment) => {
            const pet = petById.get(appointment.petId);
            const owner = pet ? userById.get(pet.ownerId) : null;
            const treatment = treatmentById.get(appointment.treatmentId);

            return [
                pet?.name,
                owner?.firstName,
                owner?.lastName,
                appointment.reason,
                treatment?.name,
            ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase()
                .includes(term);
        });
    }, [
        petById,
        scopedAppointments,
        search,
        treatmentById,
        userById,
    ]);

    const periodAppointments = useMemo(() => {
        const { start, end } = calendarState;

        if (!start || !end) return searchedAppointments;

        return searchedAppointments.filter((appointment) => {
            const time = new Date(
                `${appointment.date}T${appointment.time}:00`
            ).getTime();

            return time >= start.getTime() && time < end.getTime();
        });
    }, [calendarState, searchedAppointments]);

    const statusCounts = useMemo(() => {
        const counts = {
            all: periodAppointments.length,
            pending: 0,
            confirmed: 0,
            completed: 0,
            cancelled: 0,
        };

        periodAppointments.forEach((appointment) => {
            if (counts[appointment.status] !== undefined) {
                counts[appointment.status] += 1;
            }
        });

        return counts;
    }, [periodAppointments]);

    const filteredAppointments = useMemo(() => {
        if (statusFilter === 'all') return searchedAppointments;

        return searchedAppointments.filter(
            (appointment) => appointment.status === statusFilter
        );
    }, [searchedAppointments, statusFilter]);

    const events = useMemo(
        () =>
            filteredAppointments
                .map((appointment) => buildEvent(appointment, petById, userById))
                .filter(Boolean),
        [filteredAppointments, petById, userById]
    );

    const visibleEvents = useMemo(() => {
        const { start, end } = calendarState;
        if (!start || !end) return events;

        return events.filter((event) => {
            const time = new Date(event.start).getTime();
            return time >= start.getTime() && time < end.getTime();
        });
    }, [calendarState, events]);

    const handleDatesSet = useCallback((info) => {
        setCalendarState({
            title: buildRangeTitle(info.view),
            viewType: info.view.type,
            start: info.start,
            end: info.end,
        });
    }, []);

    const handleDateClick = useCallback(
        (info) => {
            if (!isReceptionist) return;

            if (info.view.type === 'dayGridMonth') {
                toast.info('Elegí un horario en la vista Día o Semana.');
                return;
            }

            if (info.allDay) {
                toast.info('Elegí un horario específico, no Todo el día.');
                return;
            }

            const date = toISODate(info.date);
            const time = `${pad(info.date.getHours())}:${pad(
                info.date.getMinutes()
            )}`;

            if (!TIME_SLOTS.includes(time)) {
                toast.error('Elegí un horario entre 09:00 y 17:30.');
                return;
            }

            setNewAppointment({ date, time });
        },
        [isReceptionist, toast]
    );

    const handleEventClick = useCallback((info) => {
        const appointment = appointments.find(
            (item) => Number(item.id) === Number(info.event.id)
        );

        if (appointment) {
            setSelectedAppointment(appointment);
        }
    }, [appointments]);

    const handleEventAllow = useCallback(
        (dropInfo, draggedEvent) => {
            if (!isReceptionist) return false;

            return OPEN_STATUSES.includes(
                draggedEvent.extendedProps?.status
            );
        },
        [isReceptionist]
    );

    const handleEventDrop = useCallback(
        async (info) => {
            if (!isReceptionist) {
                info.revert();
                return;
            }

            const appointment = appointments.find(
                (item) => Number(item.id) === Number(info.event.id)
            );
            const start = info.event.start;

            if (!appointment || !start) {
                info.revert();
                return;
            }

            const end =
                info.event.end ??
                new Date(start.getTime() + SLOT_MINUTES * 60 * 1000);
            const durationMinutes = Math.round(
                (end.getTime() - start.getTime()) / 60000
            );
            const time = `${pad(start.getHours())}:${pad(
                start.getMinutes()
            )}`;

            try {
                await updateAppointment(appointment.id, {
                    date: toISODate(start),
                    time,
                    durationMinutes,
                });

                toast.success(
                    `Turno de ${
                        petById.get(appointment.petId)?.name || 'la mascota'
                    } reprogramado para el ${start.toLocaleDateString(
                        'es-AR'
                    )} a las ${time}.`
                );
                await refreshData();
            } catch (err) {
                info.revert();
                toast.error(
                    err.message || 'No se pudo reprogramar el turno.'
                );
            }
        },
        [appointments, isReceptionist, petById, refreshData, toast]
    );

    const handleEventResize = useCallback(
        async (info) => {
            if (!isReceptionist) {
                info.revert();
                return;
            }

            const appointment = appointments.find(
                (item) => Number(item.id) === Number(info.event.id)
            );
            const start = info.event.start;
            const end = info.event.end;

            if (!appointment || !start || !end) {
                info.revert();
                return;
            }

            const durationMinutes = Math.round(
                (end.getTime() - start.getTime()) / 60000
            );

            if (
                durationMinutes < SLOT_MINUTES ||
                durationMinutes % SLOT_MINUTES !== 0
            ) {
                info.revert();
                toast.error(
                    'La duración debe ser múltiplo de 30 minutos.'
                );
                return;
            }

            try {
                await updateAppointment(appointment.id, {
                    durationMinutes,
                });

                toast.success(
                    `Turno de ${
                        petById.get(appointment.petId)?.name || 'la mascota'
                    } ajustado a ${durationMinutes} minutos.`
                );
                await refreshData();
            } catch (err) {
                info.revert();
                toast.error(
                    err.message || 'No se pudo cambiar la duración.'
                );
            }
        },
        [appointments, isReceptionist, petById, refreshData, toast]
    );

    const handleConfirmAppointment = useCallback(
        async (appointment) => {
            try {
                await updateAppointment(appointment.id, {
                    status: 'confirmed',
                });

                toast.success('Turno confirmado.');
                setSelectedAppointment(null);
                await refreshData();
            } catch (err) {
                toast.error(
                    err.message || 'No se pudo confirmar el turno.'
                );
            }
        },
        [refreshData, toast]
    );

    const handleOpenComplete = (appointment) => {
        setSelectedAppointment(null);
        setCompletingAppointment(appointment);
    };

    const handleOpenEdit = (appointment) => {
        setSelectedAppointment(null);
        setEditingAppointment(appointment);
    };

    const handleDeleteAppointment = async (appointment) => {
        await deleteAppointment(appointment.id);
        toast.success('Turno eliminado.');
        setSelectedAppointment(null);
        await refreshData();
    };

    const handleViewTreatment = (treatment) => {
        setSelectedAppointment(null);
        navigate(`/treatments/${treatment.id}`);
    };

    const clearFilters = () => {
        setVetFilter('all');
        setStatusFilter('all');
        setSearch('');
    };

    const openNewAppointment = () => {
        setNewAppointment({ date: toISODate(new Date()), time: '' });
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const goToPeriod = () => {
        if (periodDate) controller.gotoDate(periodDate);
        setPeriodOpen(false);
    };

    const displayName = user
        ? `${isVeterinarian ? 'Dr. ' : ''}${user.firstName} ${user.lastName}`
        : '';

    const roleLabel = isVeterinarian ? 'Veterinario' : 'Recepción';
    const roleColor = isVeterinarian ? 'green' : 'yellow';
    const sidebarItems = isVeterinarian ? VET_SIDEBAR : RECEPTION_SIDEBAR;
    const hasActiveFilters =
        statusFilter !== 'all' ||
        search.trim() !== '' ||
        (isReceptionist && vetFilter !== 'all');
    const showEmptyNotice = !loading && !loadError && visibleEvents.length === 0;

    const selectedPet = selectedAppointment
        ? pets.find(
            (pet) => Number(pet.id) === Number(selectedAppointment.petId)
        )
        : null;

    const selectedOwner = selectedPet
        ? users.find(
            (item) => Number(item.id) === Number(selectedPet.ownerId)
        )
        : null;

    const selectedVeterinarian = selectedAppointment
        ? users.find(
            (item) =>
                Number(item.id) === Number(selectedAppointment.veterinarianId)
        )
        : null;

    const selectedTreatment = selectedAppointment?.treatmentId
        ? treatments.find(
            (item) =>
                Number(item.id) === Number(selectedAppointment.treatmentId)
        )
        : null;

    return (
        <AppLayout
            sidebarItems={sidebarItems}
            userName={displayName}
            roleLabel={roleLabel}
            roleColor={roleColor}
            onLogout={handleLogout}
        >
            <div className="scheduler">
                <PageHeader
                    title="Agenda"
                    subtitle={
                        isVeterinarian
                            ? 'Consultá y organizá tus turnos.'
                            : 'Consultá los turnos de todos los veterinarios.'
                    }
                    actions={
                        <div className="scheduler__header-actions">
                            {isReceptionist && (
                                <Button onClick={openNewAppointment}>
                                    Nuevo turno
                                </Button>
                            )}
                            <Button
                                variant="secondary"
                                onClick={() =>
                                    refreshData({ notify: true })
                                }
                                loading={refreshing}
                            >
                                Actualizar
                            </Button>
                        </div>
                    }
                />

                <div className="scheduler-card">
                    <Card>
                        {loading ? (
                            <div className="scheduler__loading">
                                <Spinner label="Cargando agenda…" />
                            </div>
                        ) : loadError ? (
                            <EmptyState
                                title="No se pudo cargar la agenda"
                                message={loadError}
                                action={
                                    <Button onClick={loadData}>
                                        Reintentar
                                    </Button>
                                }
                            />
                        ) : (
                            <>
                                <div className="scheduler__toolbar">
                                    <div className="scheduler__nav">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => controller.prev()}
                                            aria-label="Período anterior"
                                        >
                                            ‹
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => controller.next()}
                                            aria-label="Período siguiente"
                                        >
                                            ›
                                        </Button>
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            onClick={() => controller.today()}
                                        >
                                            Hoy
                                        </Button>
                                    </div>

                                    <h2
                                        className="scheduler__range"
                                        aria-live="polite"
                                    >
                                        {calendarState.title}
                                    </h2>

                                    <div className="scheduler__controls">
                                        <div
                                            className="scheduler__views"
                                            role="group"
                                            aria-label="Vista"
                                        >
                                            {VIEW_OPTIONS.map((view) => (
                                                <Button
                                                    key={view.id}
                                                    variant={
                                                        calendarState.viewType ===
                                                            view.id
                                                            ? 'primary'
                                                            : 'ghost'
                                                    }
                                                    size="sm"
                                                    aria-pressed={
                                                        calendarState.viewType ===
                                                        view.id
                                                    }
                                                    onClick={() =>
                                                        controller.changeView(
                                                            view.id
                                                        )
                                                    }
                                                >
                                                    {view.label}
                                                </Button>
                                            ))}
                                        </div>

                                        <div
                                            className="scheduler__period"
                                            ref={periodRef}
                                        >
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                aria-expanded={periodOpen}
                                                aria-controls="scheduler-period-panel"
                                                onClick={() =>
                                                    setPeriodOpen(
                                                        (open) => !open
                                                    )
                                                }
                                            >
                                                Periodo
                                            </Button>

                                            {periodOpen && (
                                                <div
                                                    className="scheduler__period-panel"
                                                    id="scheduler-period-panel"
                                                    role="dialog"
                                                    aria-label="Ir a una fecha"
                                                >
                                                    <Input
                                                        label="Fecha"
                                                        type="date"
                                                        value={periodDate}
                                                        onChange={(event) =>
                                                            setPeriodDate(
                                                                event.target
                                                                    .value
                                                            )
                                                        }
                                                        autoFocus
                                                    />
                                                    <Button
                                                        size="sm"
                                                        onClick={goToPeriod}
                                                        disabled={!periodDate}
                                                    >
                                                        Ir
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="scheduler__meta">
                                    <div className="scheduler__filters">
                                        {isReceptionist && (
                                            <div className="scheduler__filter">
                                                <Select
                                                    label="Veterinario"
                                                    options={vetOptions}
                                                    value={vetFilter}
                                                    onChange={(event) =>
                                                        setVetFilter(
                                                            event.target.value
                                                        )
                                                    }
                                                />
                                            </div>
                                        )}

                                        <div className="scheduler__search">
                                            <Input
                                                label="Buscar"
                                                type="search"
                                                value={search}
                                                placeholder="Mascota, cliente o motivo"
                                                onChange={(event) =>
                                                    setSearch(event.target.value)
                                                }
                                            />
                                        </div>
                                    </div>

                                    <div
                                        className="scheduler__status-filter"
                                        role="group"
                                        aria-label="Filtrar turnos por estado"
                                    >
                                        <button
                                            type="button"
                                            className={`scheduler__chip ${
                                                statusFilter === 'all'
                                                    ? 'scheduler__chip--active'
                                                    : ''
                                            }`}
                                            aria-pressed={
                                                statusFilter === 'all'
                                            }
                                            onClick={() =>
                                                setStatusFilter('all')
                                            }
                                        >
                                            Todos
                                            <span className="scheduler__chip-count">
                                                {statusCounts.all}
                                            </span>
                                        </button>

                                        {Object.entries(STATUS).map(
                                            ([key, meta]) => (
                                                <button
                                                    key={key}
                                                    type="button"
                                                    className={`scheduler__chip ${
                                                        statusFilter === key
                                                            ? 'scheduler__chip--active'
                                                            : ''
                                                    }`}
                                                    aria-pressed={
                                                        statusFilter === key
                                                    }
                                                    onClick={() =>
                                                        setStatusFilter(key)
                                                    }
                                                >
                                                    <span
                                                        className={`scheduler__legend-dot scheduler__legend-dot--${key}`}
                                                        aria-hidden="true"
                                                    />
                                                    {meta.label}
                                                    <span className="scheduler__chip-count">
                                                        {statusCounts[key]}
                                                    </span>
                                                </button>
                                            )
                                        )}
                                    </div>
                                </div>

                                {showEmptyNotice && (
                                    <div
                                        className="scheduler__notice"
                                        role="status"
                                    >
                                        <span>
                                            {hasActiveFilters
                                                ? 'No hay turnos que coincidan con los filtros.'
                                                : 'No hay turnos en este período.'}
                                        </span>
                                        {hasActiveFilters && (
                                            <Button
                                                size="sm"
                                                variant="secondary"
                                                onClick={clearFilters}
                                            >
                                                Limpiar filtros
                                            </Button>
                                        )}
                                    </div>
                                )}

                                <div className="scheduler__calendar">
                                    <FullCalendar
                                        controller={controller}
                                        plugins={[
                                            classicTheme,
                                            dayGridPlugin,
                                            timeGridPlugin,
                                            interactionPlugin,
                                        ]}
                                        locale={esLocale}
                                        initialView={initialView}
                                        headerToolbar={false}
                                        height="100%"
                                        expandRows
                                        firstDay={1}
                                        weekends
                                        allDaySlot={false}
                                        businessHours={BUSINESS_HOURS}
                                        eventConstraint="businessHours"
                                        selectConstraint="businessHours"
                                        slotMinTime="09:00:00"
                                        slotMaxTime="18:00:00"
                                        slotDuration="00:30:00"
                                        snapDuration="00:30:00"
                                        slotHeaderInterval="01:00"
                                        slotMinHeight={52}
                                        scrollTime="09:00:00"
                                        nowIndicator
                                        timeZone="local"
                                        editable={isReceptionist}
                                        eventStartEditable={isReceptionist}
                                        eventDurationEditable={isReceptionist}
                                        eventAllow={handleEventAllow}
                                        slotEventOverlap={false}
                                        dayMaxEvents={2}
                                        moreLinkText={(count) =>
                                            `+${count} más`
                                        }
                                        slotHeaderFormat={{
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            hour12: false,
                                            omitZeroMinute: false,
                                        }}
                                        slotHeaderClass="scheduler-slot-header"
                                        slotHeaderInnerClass="scheduler-slot-header__inner"
                                        events={events}
                                        datesSet={handleDatesSet}
                                        dateClick={handleDateClick}
                                        eventClick={handleEventClick}
                                        eventDrop={handleEventDrop}
                                        eventResize={handleEventResize}
                                        eventContent={renderEventContent}
                                        blockEventInnerClass="scheduler-event__inner scheduler-event__inner--block"
                                        listItemEventInnerClass="scheduler-event__inner scheduler-event__inner--list"
                                    />
                                </div>
                            </>
                        )}
                    </Card>
                </div>
            </div>

            {isReceptionist && newAppointment && (
                <NewAppointmentModal
                    isOpen
                    initialSlot={newAppointment}
                    defaultVetId={vetFilter !== 'all' ? vetFilter : ''}
                    pets={pets}
                    vets={vets}
                    treatments={treatments}
                    appointments={appointments}
                    onClose={() => setNewAppointment(null)}
                    onCreated={() => refreshData()}
                />
            )}
            <AppointmentDetailsModal
                key={selectedAppointment?.id ?? 'empty'}
                appointment={selectedAppointment}
                pet={selectedPet}
                owner={selectedOwner}
                veterinarian={selectedVeterinarian}
                treatment={selectedTreatment}
                canManage
                onClose={() => setSelectedAppointment(null)}
                onConfirm={() =>
                    handleConfirmAppointment(selectedAppointment)
                }
                onComplete={() =>
                    handleOpenComplete(selectedAppointment)
                }
                onEdit={() => handleOpenEdit(selectedAppointment)}
                onDelete={() =>
                    handleDeleteAppointment(selectedAppointment)
                }
                onViewTreatment={
                    isVeterinarian && selectedTreatment
                        ? () => handleViewTreatment(selectedTreatment)
                        : undefined
                }
            />
            <EditAppointmentModal
                isOpen={Boolean(editingAppointment)}
                appointment={editingAppointment}
                pets={pets}
                vets={vets}
                onClose={() => setEditingAppointment(null)}
                onUpdated={() => {
                    setEditingAppointment(null);
                    refreshData();
                }}
            />
            <CompleteAppointmentModal
                isOpen={Boolean(completingAppointment)}
                appointment={completingAppointment}
                petName={
                    completingAppointment
                        ? petById.get(completingAppointment.petId)?.name
                        : ''
                }
                onClose={() => setCompletingAppointment(null)}
                onCompleted={() => {
                    setCompletingAppointment(null);
                    refreshData();
                }}
            />
        </AppLayout>
    );
}

export default Scheduler;
