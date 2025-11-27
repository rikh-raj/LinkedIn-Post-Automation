import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
})

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

// Force reload Prisma client in development
if (process.env.NODE_ENV === 'development') {
  // Clear module cache to ensure fresh Prisma client
  if (typeof module !== 'undefined' && module.hot) {
    module.hot.accept()
  }
}

