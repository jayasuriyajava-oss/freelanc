import { PrismaClient } from '@prisma/client'

const globalForPrisma = global as unknown as { prisma: PrismaClient | null | undefined }

let prismaInstance: PrismaClient | null | undefined

function createPrismaClient() {
  if (!process.env.DATABASE_URL) {
    // During build or when DATABASE_URL is not set, return null
    // This prevents build-time initialization errors
    return null
  }
  return new PrismaClient()
}

function getDb() {
  if (!prismaInstance) {
    prismaInstance = createPrismaClient()
    
    if (prismaInstance && process.env.NODE_ENV !== 'production') {
      globalForPrisma.prisma = prismaInstance
    }
  }
  
  return prismaInstance
}

// Export db as a proxy that lazily initializes the client
// and throws a descriptive error when DATABASE_URL is not available at runtime
export const db = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getDb()
    if (!client) {
      throw new Error('DATABASE_URL environment variable is not set. Please configure your database connection.')
    }
    return client[prop as keyof PrismaClient]
  },
  has(_target, prop) {
    const client = getDb()
    return client ? prop in client : false
  },
})
