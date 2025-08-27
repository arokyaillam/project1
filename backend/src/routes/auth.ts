import type { Elysia } from 'elysia'
import { getPrisma } from '../db'
import { hashPassword, verifyPassword, signToken, verifyToken } from '../auth'
import { rateLimitByIP } from '../middleware/rateLimit'
import { validateRegister, validateLogin, formatZodError } from '../middleware/validate'

export function registerAuth(app: Elysia) {
  app.post('/auth/register', async ({ body }) => {
  // rate limit
  const rl = rateLimitByIP('auth:register', 10, 60)
  const rlResp = rl({ request: {}, headers: {} })
  if (rlResp) return rlResp
  const invalid = validateRegister(body)
  if (invalid) {
    const payload = { ok: false, error: 'validation_failed', details: formatZodError(invalid) }
    return new Response(JSON.stringify(payload), { status: 400, headers: { 'Content-Type': 'application/json' } })
  }
  const { email, password } = body as { email: string; password: string }
    const prisma = getPrisma()
    if (!prisma) return { ok: false, error: 'db not configured' }
    try {
      const hashed = await hashPassword(password)
      const user = await prisma.user.create({ data: { email, password: hashed } })
      return { ok: true, id: user.id }
    } catch (err: any) {
      return { ok: false, error: 'unable to create user', detail: err.message }
    }
  })

  app.post('/auth/login', async ({ body }) => {
  const rl = rateLimitByIP('auth:login', 20, 60)
  const rlResp = rl({ request: {}, headers: {} })
  if (rlResp) return rlResp
  const invalid = validateLogin(body)
  if (invalid) {
    const payload = { ok: false, error: 'validation_failed', details: formatZodError(invalid) }
    return new Response(JSON.stringify(payload), { status: 400, headers: { 'Content-Type': 'application/json' } })
  }
  const { email, password } = body as { email: string; password: string }
    const prisma = getPrisma()
    if (!prisma) return { ok: false, error: 'db not configured' }
    try {
      const user = await prisma.user.findUnique({ where: { email } })
      if (!user) return { ok: false, error: 'invalid credentials' }
      const ok = await verifyPassword(password, user.password)
      if (!ok) return { ok: false, error: 'invalid credentials' }
      const token = await signToken({ sub: user.id, email: user.email })
      return { ok: true, token }
    } catch (err: any) {
      return { ok: false, error: 'unable to verify credentials', detail: err.message }
    }
  })

  app.get('/auth/me', async ({ headers }) => {
    const auth = headers && typeof headers === 'object' && 'authorization' in headers ? (headers as Record<string, string>)['authorization'] : undefined
    if (!auth) return { ok: false, error: 'missing token' }
    const token = auth.replace(/^Bearer\s+/i, '')
    try {
      const payload = await verifyToken(token as string)
      return { ok: true, payload }
    } catch (err) {
      return { ok: false, error: 'invalid token' }
    }
  })
}
