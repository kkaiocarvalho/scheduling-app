import { Elysia, t } from 'elysia';
import { db } from '../db/client';
import { getAvailableSlots } from '../services/availability';
import { authGuard } from '../utils/auth';

export const appointmentRoutes = new Elysia({ prefix: '/appointments' })
  .get(
    '/availability',
    ({ query, set }) => {
      try {
        const service = query.serviceId
          ? (db.query(`SELECT duration_minutes FROM services WHERE id = ?`).get(Number(query.serviceId)) as
              | { duration_minutes: number }
              | undefined)
          : undefined;

        const slots = getAvailableSlots(
          Number(query.professionalId),
          query.date,
          service?.duration_minutes
        );
        return slots;
      } catch (error) {
        set.status = 400;
        return { message: error instanceof Error ? error.message : 'Erro ao buscar horários' };
      }
    },
    {
      query: t.Object({
        professionalId: t.String(),
        date: t.String(),
        serviceId: t.Optional(t.String())
      })
    }
  )
  .post(
    '/',
    ({ body, set }) => {
      const service = db
        .query(`SELECT duration_minutes FROM services WHERE id = ?`)
        .get(body.serviceId) as { duration_minutes: number } | undefined;

      if (!service) {
        set.status = 404;
        return { message: 'Serviço não encontrado' };
      }

      const availableSlots = getAvailableSlots(body.professionalId, body.appointmentDate, service.duration_minutes);
      const selected = availableSlots.find((slot) => slot.startTime === body.startTime);

      if (!selected) {
        set.status = 409;
        return { message: 'Horário indisponível' };
      }

      const result = db
        .query(`
          INSERT INTO appointments (
            customer_name,
            customer_email,
            professional_id,
            service_id,
            appointment_date,
            start_time,
            end_time,
            status,
            notes
          ) VALUES (?, ?, ?, ?, ?, ?, ?, 'scheduled', ?)
        `)
        .run(
          body.customerName,
          body.customerEmail,
          body.professionalId,
          body.serviceId,
          body.appointmentDate,
          selected.startTime,
          selected.endTime,
          body.notes ?? null
        );

      return { id: Number(result.lastInsertRowid), message: 'Agendamento criado com sucesso' };
    },
    {
      body: t.Object({
        customerName: t.String({ minLength: 2 }),
        customerEmail: t.String({ format: 'email' }),
        professionalId: t.Number(),
        serviceId: t.Number(),
        appointmentDate: t.String(),
        startTime: t.String(),
        notes: t.Optional(t.String())
      })
    }
  )
  .use(authGuard)
  .get('/', () => {
    return db
      .query(`
        SELECT
          a.id,
          a.customer_name as customerName,
          a.customer_email as customerEmail,
          a.appointment_date as appointmentDate,
          a.start_time as startTime,
          a.end_time as endTime,
          a.status,
          a.notes,
          p.name as professionalName,
          s.name as serviceName,
          s.price,
          a.created_at as createdAt
        FROM appointments a
        INNER JOIN professionals p ON p.id = a.professional_id
        INNER JOIN services s ON s.id = a.service_id
        ORDER BY a.appointment_date ASC, a.start_time ASC
      `)
      .all();
  })
  .patch(
    '/:id/cancel',
    ({ params }) => {
      db.query(`UPDATE appointments SET status = 'cancelled' WHERE id = ?`).run(Number(params.id));
      return { message: 'Agendamento cancelado' };
    },
    {
      params: t.Object({ id: t.String() })
    }
  )
  .get('/dashboard', () => {
    const totalAppointments = db.query(`SELECT COUNT(*) as total FROM appointments`).get() as { total: number };
    const scheduled = db
      .query(`SELECT COUNT(*) as total FROM appointments WHERE status = 'scheduled'`)
      .get() as { total: number };
    const cancelled = db
      .query(`SELECT COUNT(*) as total FROM appointments WHERE status = 'cancelled'`)
      .get() as { total: number };
    const professionals = db.query(`SELECT COUNT(*) as total FROM professionals`).get() as { total: number };
    const services = db.query(`SELECT COUNT(*) as total FROM services`).get() as { total: number };

    return {
      totalAppointments: totalAppointments.total,
      scheduled: scheduled.total,
      cancelled: cancelled.total,
      professionals: professionals.total,
      services: services.total
    };
  });
