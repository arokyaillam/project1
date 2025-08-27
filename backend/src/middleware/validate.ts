import { z } from 'zod'

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
})

export function validateRegister(body: any) {
  const res = registerSchema.safeParse(body)
  if (!res.success) return res.error
  return null
}

export function validateLogin(body: any) {
  const res = loginSchema.safeParse(body)
  if (!res.success) return res.error
  return null
}

export function formatZodError(err: any) {
  if (!err || !err.issues) return []
  return err.issues.map((i: any) => ({ path: i.path.join('.'), message: i.message }))
}
