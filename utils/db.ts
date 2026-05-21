import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.ts";

const connectionString = Deno.env.get("DATABASE_URL")!;
const adapter = new PrismaPg({ connectionString });

// Prevent multiple instances of Prisma Client in development
// when Hot Module Replacement (HMR) reloads the module.
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const db = globalForPrisma.prisma || new PrismaClient({ adapter });

if (Deno.env.get("NODE_ENV") !== "production") {
  globalForPrisma.prisma = db;
}
