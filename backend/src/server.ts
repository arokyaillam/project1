import 'dotenv/config'
import { Elysia } from 'elysia'
import cors from '@elysiajs/cors'
import { swaggerPlugin } from './middleware/swagger'
import { registerHealth } from './routes/health'
import { registerCache } from './routes/cache'
import { registerAuth } from './routes/auth'
import { runMigrations } from './db/migrate'

const PORT = Number(process.env.PORT ?? 3000)

const rawDb = process.env.DATABASE_URL
if (rawDb) {
  const masked = rawDb.replace(/:(.*)@/, ':****@')
  console.log('Using DATABASE_URL:', masked)
} else {
  console.log('DATABASE_URL not set')
}

const app = new Elysia()
  .use(cors())
  // .use(swaggerPlugin) // temporarily disabled for testing response behavior
  .get('/', () => ({ message: 'Hello from Elysia' }))

registerHealth(app)
registerCache(app)
registerAuth(app)

const block = process.env.DB_BLOCK_MIGRATIONS === 'true'
if (block) {
  console.log('DB_BLOCK_MIGRATIONS=true — running migrations before listening')
  try {
    await runMigrations()
  } catch (e) {
    console.error('Migration failed in blocking mode, exiting', e)
    process.exit(1)
  }
} else {
  // Run DB migrations in background (best effort)
  runMigrations().catch((e) => console.warn('Migration background error', e))
}

app.listen(PORT)
console.log(`Elysia server running at http://localhost:${PORT}`)
