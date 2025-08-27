import bcrypt from 'bcryptjs'
import { SignJWT, jwtVerify } from 'jose'
import { getPrisma } from '../db'

const JWT_SECRET = process.env.JWT_SECRET ?? 'replace-me'

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash)
}

export async function signToken(payload: Record<string, unknown>, expiresIn = '1h') {
  const alg = 'HS256'
  const key = new TextEncoder().encode(JWT_SECRET)
  return await new SignJWT(payload).setProtectedHeader({ alg }).setExpirationTime(expiresIn).sign(key)
}

export async function verifyToken(token: string) {
  const key = new TextEncoder().encode(JWT_SECRET)
  const { payload } = await jwtVerify(token, key)
  return payload
}
