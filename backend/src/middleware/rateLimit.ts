// Simple in-memory fixed-window rate limiter
const windows = new Map<string, { count: number; reset: number }>()

export function rateLimit(key: string, limit = 10, windowSeconds = 60) {
  return (ctx: any) => {
    const now = Date.now()
    const entry = windows.get(key) || { count: 0, reset: now + windowSeconds * 1000 }
    if (now > entry.reset) {
      entry.count = 0
      entry.reset = now + windowSeconds * 1000
    }
    entry.count += 1
    windows.set(key, entry)
    if (entry.count > limit) {
      return { status: 429, body: { ok: false, error: 'rate limit exceeded' } }
    }
    return undefined
  }
}

export function rateLimitByIP(reqKey = 'auth', limit = 10, windowSeconds = 60) {
  return (ctx: any) => {
    const ip = (ctx.request && ctx.request.ip) || (ctx.headers && ctx.headers['x-forwarded-for']) || 'unknown'
    const key = `${reqKey}:${ip}`
    return rateLimit(key, limit, windowSeconds)(ctx)
  }
}
