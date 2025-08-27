import { Pool } from 'pg'

export async function waitForDb(
  connectionString: string | undefined,
  opts?: { retries?: number; initialDelayMs?: number; maxDelayMs?: number; multiplier?: number }
) {
  const retries = opts?.retries ?? 10
  const initialDelayMs = opts?.initialDelayMs ?? 500
  const maxDelayMs = opts?.maxDelayMs ?? 10000
  const multiplier = opts?.multiplier ?? 1.5

  if (!connectionString) throw new Error('No connection string')
  const pool = new Pool({ connectionString })

  let attempt = 0
  let delay = initialDelayMs

  while (attempt < retries) {
    try {
      const client = await pool.connect()
      await client.query('SELECT 1')
      client.release()
      await pool.end()
      return true
    } catch (err) {
      attempt++
      // exponential backoff with jitter
      const jitter = Math.random() * 100
      const wait = Math.min(maxDelayMs, delay) + jitter
      await new Promise((r) => setTimeout(r, wait))
      delay = Math.min(maxDelayMs, delay * multiplier)
    }
  }

  await pool.end().catch(() => {})
  throw new Error('DB not ready after retries')
}
