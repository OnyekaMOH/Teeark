"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { setSetting, type SettingKey } from "@/lib/settings";
import { audit } from "@/lib/audit";

const schema = z.object({
  delivery_fee_naira: z.coerce.number().int().min(0, "Delivery fee cannot be negative.").max(500000),
  pickup_address: z.string().trim().min(5, "Enter the pickup address."),
  pickup_hours: z.string().trim().min(3),
  whatsapp_number: z.string().trim().regex(/^\d{10,15}$/, "Use digits only, with the country code, e.g. 2348012345678."),
  support_email: z.string().trim().email("Enter a valid email."),
  instagram_handle: z.string().trim().regex(/^[A-Za-z0-9._]{1,30}$/, "Use the handle without the @."),
  stockpile_policy_note: z.string().trim().min(10).max(400),
});

export async function saveSettings(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = schema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) redirect(`/admin/settings?error=${encodeURIComponent(parsed.error.issues[0].message)}`);
  const d = parsed.data;
  await setSetting("delivery_fee_kobo" as SettingKey, String(d.delivery_fee_naira * 100));
  await setSetting("pickup_address", d.pickup_address);
  await setSetting("pickup_hours", d.pickup_hours);
  await setSetting("whatsapp_number", d.whatsapp_number);
  await setSetting("support_email", d.support_email);
  await setSetting("instagram_handle", d.instagram_handle);
  await setSetting("stockpile_policy_note", d.stockpile_policy_note);
  await audit(admin, "settings.update", "settings", null, { delivery_fee_naira: d.delivery_fee_naira, whatsapp_number: d.whatsapp_number });
  revalidatePath("/", "layout");
  redirect("/admin/settings?saved=1");
}

