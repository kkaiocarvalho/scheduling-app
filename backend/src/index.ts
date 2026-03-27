import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import { jwt } from '@elysiajs/jwt';
import { swagger } from '@elysiajs/swagger';
import { initDb } from './db/init';
import { authRoutes } from './routes/auth';
import { professionalRoutes } from './routes/professionals';
import { serviceRoutes } from './routes/services';
import { appointmentRoutes } from './routes/appointments';
import { db } from './db/client';

initDb();

const hasProfessionals = db.query(`SELECT COUNT(*) as total FROM professionals`).get() as { total: number };
if (!hasProfessionals.total) {
  db.query(
    `INSERT INTO professionals (name, specialty, start_hour, end_hour, slot_minutes) VALUES (?, ?, ?, ?, ?), (?, ?, ?, ?, ?)`
  ).run(
    'Ana Souza',
    'Clínica Geral',
    '09:00',
    '18:00',
    60,
    'Carlos Lima',
    'Fisioterapia',
    '08:00',
    '17:00',
    30
  );
}

const hasServices = db.query(`SELECT COUNT(*) as total FROM services`).get() as { total: number };
if (!hasServices.total) {
  db.query(`INSERT INTO services (name, duration_minutes, price) VALUES (?, ?, ?), (?, ?, ?), (?, ?, ?)`).run(
    'Consulta Inicial',
    60,
    120,
    'Retorno',
    30,
    80,
    'Sessão Terapêutica',
    60,
    150
  );
}

const app = new Elysia()
  .use(cors({ origin: true, credentials: true }))
  .use(
    jwt({
      name: 'jwt',
      secret: process.env.JWT_SECRET || 'super-secret-key-change-me'
    })
  )
  .use(swagger({ path: '/docs' }))
  .get('/', () => ({ message: 'Scheduling API is running' }))
  .use(authRoutes)
  .use(professionalRoutes)
  .use(serviceRoutes)
  .use(appointmentRoutes)
  .listen(Number(process.env.PORT || 3001));

console.log(`🗓️ Backend running at http://localhost:${app.server?.port}`);
