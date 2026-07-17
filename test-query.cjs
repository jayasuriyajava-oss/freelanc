require('dotenv/config')
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3')
const { PrismaClient } = require('@prisma/client')

const url = process.env.DATABASE_URL || 'file:./dev.db'
console.log('[test] DATABASE_URL:', url)

const adapter = new PrismaBetterSqlite3({ url })
const db = new PrismaClient({ adapter })

db.user.findUnique({ where: { email: 'a@b.com' } })
  .then(r => {
    console.log('[test] SUCCESS result:', r)
    return db.$disconnect()
  })
  .catch(e => {
    console.error('[test] QUERY ERROR:', e.message)
    console.error('[test] Full error:', e)
    return db.$disconnect()
  })
