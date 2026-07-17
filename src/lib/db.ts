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
// and returns null during build when DATABASE_URL is not available
export const db = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getDb()
    if (!client) {
      // Return a no-op function for method calls during build
      if (typeof prop === 'string' && prop.startsWith('$')) {
        return () => Promise.resolve(null)
      }
      return undefined
    }
    return client[prop as keyof PrismaClient]
  },
  has(_target, prop) {
    const client = getDb()
    return client ? prop in client : false
  },
})
