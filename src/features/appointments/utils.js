// Bloques de 30 minutos de 09:00 a 17:30.
export const TIME_SLOTS = Array.from({ length: 18 }, (_, i) => {
    const hours = String(9 + Math.floor(i / 2)).padStart(2, '0');
    const minutes = i % 2 === 0 ? '00' : '30';
    return `${hours}:${minutes}`;
});

// Importe base de una consulta pedida por el cliente.
// En turnos de tratamientos lo define el veterinario.
export const DEFAULT_AMOUNT = 10000;

/**
 * Suma minutos a un horario HH:MM.
 *
 * @param {string} time
 * @param {number} minutes
 * @returns {string}
 */
export const addMinutesToTime = (time, minutes) => {
    const [hours, mins] = String(time).split(':').map(Number);
    const total = hours * 60 + mins + Number(minutes);
    const nextHours = Math.floor(total / 60) % 24;
    const nextMinutes = total % 60;

    return `${String(nextHours).padStart(2, '0')}:${String(nextMinutes).padStart(2, '0')}`;
};

/**
 * Etiqueta visible para un horario, mostrando inicio y fin.
 *
 * @param {string} time Hora de inicio HH:MM.
 * @param {number} [durationMinutes=30]
 * @returns {string}
 */
export const formatSlotRange = (time, durationMinutes = 30) =>
    `${time} – ${addMinutesToTime(time, durationMinutes)}`;
