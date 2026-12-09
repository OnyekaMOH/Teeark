import { db, schema } from "@/db";
import { clientIp } from "./rate-limit";
import type { CurrentUser } from "./auth";

/** Records an admin action. Never store passwords, tokens or card data in `detail`. */
export async function audit(
  actor: Pick<CurrentUser, "id" | "email">,
  action: string,
  entity: string,
  entityId: string | null,
  detail?: Record<string, unknown>,
) {
  await db.insert(schema.auditLogs).values({
    actorId: actor.id,
    actorEmail: actor.email,
    action,
    entity,
    entityId,
    detail: detail ?? null,
    ip: await clientIp(),
  });
}
