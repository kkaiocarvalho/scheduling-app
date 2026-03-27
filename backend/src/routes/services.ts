import { Elysia, t } from 'elysia';
import { db } from '../db/client';
import { authGuard } from '../utils/auth';

export const serviceRoutes = new Elysia({ prefix: '/services' })
  .get('/', () => db.query(`SELECT * FROM services ORDER BY name ASC`).all())
  .use(authGuard)
  .post(
    '/',
    ({ body }) => {
      const result = db
        .query(`INSERT INTO services (name, duration_minutes, price) VALUES (?, ?, ?)`)
        .run(body.name, body.durationMinutes, body.price);

      return { id: Number(result.lastInsertRowid), ...body };
    },
    {
      body: t.Object({
        name: t.String({ minLength: 2 }),
        durationMinutes: t.Number({ minimum: 15 }),
        price: t.Number({ minimum: 0 })
      })
    }
  );
