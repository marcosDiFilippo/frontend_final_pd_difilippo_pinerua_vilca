export {
    createAppointment,
    getAppointments,
    getAvailability,
    updateAppointment,
} from './api';
export { DEFAULT_AMOUNT, TIME_SLOTS, formatSlotRange } from './utils';
export { default as ClientAppointmentsPage } from './components/ClientAppointmentsPage';
export { default as AdminAppointmentsPage } from './components/AdminAppointmentsPage';
export { default as Scheduler } from './components/Scheduler';
export { default as ReceptionistAppointmentsPage } from './components/ReceptionistAppointmentsPage';