import { db, schema } from "@/db";

const { notifications } = schema;

/**
 * Records every customer and admin notification in the database so nothing is lost.
 * A sending worker (email provider, WhatsApp Cloud API) picks up `queued` rows.
 * In this preview no provider is connected, so rows stay `queued` and are printed to the server log.
 */
export async function notify(
  channel: "email" | "whatsapp" | "admin",
  recipient: string,
  event: string,
  body: string,
) {
  await db.insert(notifications).values({ channel, recipient, event, body, status: "queued" });
  if (process.env.NODE_ENV !== "production") {
    console.log(`[notify:${channel}] ${event} -> ${recipient}: ${body}`);
  }
}
