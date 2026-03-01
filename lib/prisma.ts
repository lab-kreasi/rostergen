import { PrismaClient } from "@prisma/client";

// Mencegah pembuatan instance Prisma Client yang berlebihan saat development (Hot Reloading)
const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ["query"], // Ini akan menampilkan log SQL di terminal untuk memudahkan debugging
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;