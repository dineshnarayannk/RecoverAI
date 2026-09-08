import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import type { PoolConfig } from "mariadb";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient(): PrismaClient {
  let connectionUrl = process.env.DATABASE_URL || "";
  if (connectionUrl.startsWith("mysql://")) {
    connectionUrl = connectionUrl.replace("mysql://", "mariadb://");
  }

  let adapter: PrismaMariaDb;
  try {
    const parsed = new URL(connectionUrl);
    const poolConfig: PoolConfig = {
      host: parsed.hostname,
      port: parseInt(parsed.port || "4000"),
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.replace("/", ""),
      ssl: {
        rejectUnauthorized: true,
      },
      connectionLimit: 15,
      connectTimeout: 15000,
      acquireTimeout: 15000,
      idleTimeout: 60000,
      keepAliveDelay: 10000,
    };
    adapter = new PrismaMariaDb(poolConfig as any);
  } catch {
    adapter = new PrismaMariaDb(connectionUrl);
  }

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
