import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("DATABASE_URL is not set. Copy .env.local.example to .env.local and fill it in.");
}

// Reuse one connection pool across hot reloads in development.
const globalForDb = globalThis as unknown as { __teearkSql?: ReturnType<typeof postgres> };
const client = globalForDb.__teearkSql ?? postgres(url, { max: 10, prepare: false });
if (process.env.NODE_ENV !== "production") globalForDb.__teearkSql = client;

export const db = drizzle(client, { schema });
export { schema };
