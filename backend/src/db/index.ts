import { Pool } from 'pg'
import { PrismaClient } from '@prisma/client'

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})

export async function query(text: string, params?: any[]) {
  const client = await pool.connect()
  try {
    const res = await client.query(text, params)
    return res
  } finally {
    client.release()
  }
}

let _prisma: PrismaClient | undefined
export function getPrisma(): PrismaClient | undefined {
  if (_prisma) return _prisma
  if (!process.env.DATABASE_URL) return undefined
  _prisma = new PrismaClient()
  return _prisma
}

export default pool
