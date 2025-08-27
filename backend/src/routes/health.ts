import type { Elysia } from 'elysia'

export function registerHealth(app: Elysia) {
  app.get('/health', () => ({ status: 'ok' }))
}
