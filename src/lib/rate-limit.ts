import { headers } from "next/headers";
import { sql } from "drizzle-orm";
import { db, schema } from "@/db";

/**
 * Counts attempts per key in a fixed window, stored in Postgres so every server instance shares it.
 * Returns false once the limit is reached. Use for sign-in, registration and order tracking.
 */
export async function allowRequest(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const rows = await db.execute<{ count: number }>(sql`
    INSERT INTO ${schema.rateLimits} (key, count, window_start)
    VALUES (${key}, 1, now())
    ON CONFLICT (key) DO UPDATE SET
      count = CASE
        WHEN ${schema.rateLimits.windowStart} < now() - make_interval(secs => ${windowSeconds}) THEN 1
        ELSE ${schema.rateLimits.count} + 1
      END,
      window_start = CASE
        WHEN ${schema.rateLimits.windowStart} < now() - make_interval(secs => ${windowSeconds}) THEN now()
        ELSE ${schema.rateLimits.windowStart}
      END
    RETURNING count
  `);
  const count = Number(rows[0]?.count ?? 0);
  return count <= limit;
}

/** Client IP as seen by the proxy in front of the app. Falls back to "unknown". */
export async function clientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip") || "unknown";
}
