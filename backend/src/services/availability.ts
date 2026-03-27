import dayjs from 'dayjs';
import { db } from '../db/client';

function timeToMinutes(time: string) {
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
}

function minutesToTime(total: number) {
  const hour = Math.floor(total / 60).toString().padStart(2, '0');
  const minute = (total % 60).toString().padStart(2, '0');
  return `${hour}:${minute}`;
}

export function getAvailableSlots(professionalId: number, date: string, serviceDurationMinutes?: number) {
  const professional = db.query(`SELECT * FROM professionals WHERE id = ?`).get(professionalId) as
    | { id: number; start_hour: string; end_hour: string; slot_minutes: number }
    | undefined;

  if (!professional) {
    throw new Error('Profissional não encontrado');
  }

  const duration = serviceDurationMinutes ?? professional.slot_minutes;
  const start = timeToMinutes(professional.start_hour);
  const end = timeToMinutes(professional.end_hour);

  const appointments = db
    .query(`
      SELECT start_time, end_time
      FROM appointments
      WHERE professional_id = ?
        AND appointment_date = ?
        AND status = 'scheduled'
    `)
    .all(professionalId, date) as Array<{ start_time: string; end_time: string }>;

  const busyRanges = appointments.map((item) => ({
    start: timeToMinutes(item.start_time),
    end: timeToMinutes(item.end_time)
  }));

  const slots: Array<{ startTime: string; endTime: string }> = [];

  for (let cursor = start; cursor + duration <= end; cursor += professional.slot_minutes) {
    const slotStart = cursor;
    const slotEnd = cursor + duration;

    const overlaps = busyRanges.some((busy) => slotStart < busy.end && slotEnd > busy.start);
    if (!overlaps) {
      slots.push({
        startTime: minutesToTime(slotStart),
        endTime: minutesToTime(slotEnd)
      });
    }
  }

  return slots.filter((slot) => dayjs(`${date} ${slot.startTime}`).isAfter(dayjs().subtract(1, 'minute')));
}
