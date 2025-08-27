import fs from 'fs'
import path from 'path'
import { query, getPrisma } from './index'
import { waitForDb } from './ready'

export async function runMigrations() {
  if (!process.env.DATABASE_URL) {
    console.log('DATABASE_URL not set — skipping migrations')
    return
  }
  const sqlPath = path.join(process.cwd(), 'docker', 'initdb', '01_create_hypertable.sql')
  if (!fs.existsSync(sqlPath)) {
    console.warn('Migration file not found:', sqlPath)
    return
  }

  const sql = fs.readFileSync(sqlPath, 'utf8')
  try {
    // Wait for DB to be ready (retries)
    const block = process.env.DB_BLOCK_MIGRATIONS === 'true'
    try {
      await waitForDb(process.env.DATABASE_URL, { retries: 12, initialDelayMs: 500, maxDelayMs: 5000 })
    } catch (e) {
      console.warn('DB readiness check failed', e)
      if (block) throw e
      console.warn('Continuing without DB readiness (non-blocking mode)')
    }
    const prisma = getPrisma()
    if (prisma) {
      // Split SQL into individual statements and execute them one by one
      const statements = sql
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0 && !s.startsWith('--'))

      for (const statement of statements) {
        if (statement.trim()) {
          try {
            await prisma.$executeRawUnsafe(statement)
          } catch (err: any) {
            // Ignore "already exists" errors
            if (err.message?.includes('already exists') || err.message?.includes('already a hypertable')) {
              console.log('Skipping statement (already exists):', statement.substring(0, 50) + '...')
            } else {
              throw err
            }
          }
        }
      }
    } else {
      await query(sql)
    }
    console.log('Migrations applied')
  } catch (err) {
    console.error('Migration error', err)
  }
}

if (import.meta.main) {
  runMigrations().then(() => process.exit(0))
}
