import { Elysia, t } from 'elysia';
import { db } from '../db/client';
import { authGuard } from '../utils/auth';

export const professionalRoutes = new Elysia({ prefix: '/professionals' })
  .get('/', () => {
    return db.query(`SELECT * FROM professionals ORDER BY name ASC`).all();
  })
  .use(authGuard)
  .post(
    '/',
    ({ body }) => {
      const result = db
        .query(
          `INSERT INTO professionals (name, specialty, start_hour, end_hour, slot_minutes) VALUES (?, ?, ?, ?, ?)`
        )
        .run(body.name, body.specialty, body.startHour, body.endHour, body.slotMinutes);

      return {
        id: Number(result.lastInsertRowid),
        ...body
      };
    },
    {
      body: t.Object({
        name: t.String({ minLength: 2 }),
        specialty: t.String({ minLength: 2 }),
        startHour: t.String(),
        endHour: t.String(),
        slotMinutes: t.Number({ minimum: 15 })
      })
    }
  );
