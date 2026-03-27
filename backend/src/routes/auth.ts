import { Elysia, t } from 'elysia';
import { db } from '../db/client';
import { comparePassword, hashPassword } from '../utils/password';

export const authRoutes = new Elysia({ prefix: '/auth' })
  .post(
    '/register',
    async ({ body, jwt, set }) => {
      const existing = db.query(`SELECT id FROM users WHERE email = ?`).get(body.email) as { id: number } | null;
      if (existing) {
        set.status = 409;
        return { message: 'E-mail já cadastrado' };
      }

      const passwordHash = await hashPassword(body.password);
      const result = db
        .query(`INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')`)
        .run(body.name, body.email, passwordHash);

      const user = {
        id: Number(result.lastInsertRowid),
        name: body.name,
        email: body.email,
        role: 'admin'
      };

      const token = await jwt.sign({ sub: user.id, name: user.name, email: user.email, role: user.role });
      return { user, token };
    },
    {
      body: t.Object({
        name: t.String({ minLength: 2 }),
        email: t.String({ format: 'email' }),
        password: t.String({ minLength: 6 })
      })
    }
  )
  .post(
    '/login',
    async ({ body, jwt, set }) => {
      const user = db
        .query(`SELECT id, name, email, password_hash, role FROM users WHERE email = ?`)
        .get(body.email) as
        | { id: number; name: string; email: string; password_hash: string; role: string }
        | undefined;

      if (!user) {
        set.status = 401;
        return { message: 'Credenciais inválidas' };
      }

      const isValid = await comparePassword(body.password, user.password_hash);
      if (!isValid) {
        set.status = 401;
        return { message: 'Credenciais inválidas' };
      }

      const token = await jwt.sign({ sub: user.id, name: user.name, email: user.email, role: user.role });
      return {
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
        token
      };
    },
    {
      body: t.Object({
        email: t.String({ format: 'email' }),
        password: t.String({ minLength: 6 })
      })
    }
  );
