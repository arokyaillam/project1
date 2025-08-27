import { createClient } from '@redis/client'

let client: ReturnType<typeof createClient> | null = null

export function getRedis() {
  if (client) return client
  const url = process.env.REDIS_URL
  if (!url) return null
  client = createClient({ url })
  client.on('error', (err: any) => console.error('Redis Client Error', err))
  client.connect().catch((e) => console.warn('Redis connect error', e))
  return client
}
