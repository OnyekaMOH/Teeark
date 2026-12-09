import { db, schema } from "@/db";

const { settings } = schema;

export const SETTING_DEFAULTS = {
  delivery_fee_kobo: "150000", // ₦1,500
  pickup_address: "Pickup address to be confirmed by Teeark",
  pickup_hours: "Mon to Sat, 11am to 6pm",
  whatsapp_number: "2348000000000", // international format, no +
  support_email: "hello@teeark.com",
  instagram_handle: "teeark",
  stockpile_policy_note:
    "Stockpile lasts one calendar month from your first stockpiled purchase. Later purchases share the same deadline and cannot extend it.",
} as const;

export type SettingKey = keyof typeof SETTING_DEFAULTS;
export type Settings = Record<SettingKey, string>;

export async function getSettings(): Promise<Settings> {
  const rows = await db.select().from(settings);
  const merged: Record<string, string> = { ...SETTING_DEFAULTS };
  for (const row of rows) merged[row.key] = row.value;
  return merged as Settings;
}

export async function setSetting(key: SettingKey, value: string) {
  await db
    .insert(settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: settings.key, set: { value } });
}
