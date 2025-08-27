import type { Elysia } from 'elysia'
import { getRedis } from '../cache'

export function registerCache(app: Elysia) {
  app.get('/cache/:key', async ({ params }) => {
    const client = getRedis()
    if (!client) return { ok: false, error: 'redis not configured' }
    const val = await client.get(params.key)
    return { ok: true, value: val }
  })

  app.post('/cache', async ({ body }) => {
    const { key, value, ttl } = body as { key: string; value: string; ttl?: number }
    const client = getRedis()
    if (!client) return { ok: false, error: 'redis not configured' }
    if (ttl) {
      await client.set(key, value)
      await client.expire(key, ttl)
    } else {
      await client.set(key, value)
    }
    return { ok: true }
  })
}
