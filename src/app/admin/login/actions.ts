"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { createSession, upgradePasswordHashIfLegacy, verifyPassword } from "@/lib/auth";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";
import type { FormState } from "@/components/store/AuthForm";

export async function adminLogin(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!(await allowRequest(`admin-login:${await clientIp()}:${email}`, 5, 900))) {
    return { error: "Too many attempts. Please wait 15 minutes and try again." };
  }
  const password = String(formData.get("password") ?? "");
  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
  const ok = user && user.role === "admin" ? await verifyPassword(password, user.passwordHash) : false;
  if (!user || !ok) return { error: "Email or password is not right." };
  await upgradePasswordHashIfLegacy(user.id, password, user.passwordHash);
  await createSession(user.id);
  await audit({ id: user.id, email: user.email }, "admin.sign_in", "user", user.id);
  redirect("/admin");
}
