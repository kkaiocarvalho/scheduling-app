import type { Elysia } from 'elysia';

export function authGuard(app: Elysia<any>) {
  return app.derive(async ({ headers, jwt, set }) => {
    const authHeader = headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      set.status = 401;
      throw new Error('Token não informado');
    }

    const payload = await jwt.verify(token);
    if (!payload) {
      set.status = 401;
      throw new Error('Token inválido');
    }

    return {
      user: payload as { sub: number; name: string; email: string; role: string }
    };
  });
}
