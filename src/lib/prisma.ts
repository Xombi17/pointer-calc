import { PrismaClient } from '@prisma/client';

type GlobalWithPrisma = typeof globalThis & { prisma?: PrismaClient };
const globalForPrisma = globalThis as GlobalWithPrisma;

// Lazily create Prisma only when invoked (prevents constructor from running during static builds
// where DATABASE_URL is absent). Cache in dev to avoid exhausting connections.
export function getPrisma(): PrismaClient {
  if (!globalForPrisma.prisma) {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error('DATABASE_URL is not set');
    }

    globalForPrisma.prisma = new PrismaClient({
      datasources: {
        db: { url: databaseUrl },
      },
    });
  }

  return globalForPrisma.prisma;
}

export const prisma = getPrisma();
