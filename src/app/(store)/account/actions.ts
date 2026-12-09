"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { createSession, destroySession, hashPassword, requireCustomer, upgradePasswordHashIfLegacy, verifyPassword } from "@/lib/auth";
import { allowRequest, clientIp } from "@/lib/rate-limit";

export type AccountState = { error?: string; success?: string; fieldErrors?: Record<string, string> };

const { users } = schema;

const registerSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  email: z.string().trim().toLowerCase().email("Please enter a valid email."),
  phone: z.string().trim().regex(/^(\+?234|0)[789]\d{9}$/, "Enter a Nigerian phone number."),
  password: z.string().min(8, "Use at least 8 characters."),
});

export async function register(_prev: AccountState, formData: FormData): Promise<AccountState> {
  if (!(await allowRequest(`register:${await clientIp()}`, 5, 3600))) {
    return { error: "Too many sign-up attempts from this network. Please try again later." };
  }
  const parsed = registerSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { error: "Please check the highlighted fields.", fieldErrors };
  }
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, parsed.data.email)).limit(1);
  if (existing.length) return { error: "An account with this email already exists. Sign in instead." };

  const [created] = await db
    .insert(users)
    .values({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      passwordHash: await hashPassword(parsed.data.password),
    })
    .returning({ id: users.id });
  await createSession(created.id);
  redirect("/account");
}

export async function login(_prev: AccountState, formData: FormData): Promise<AccountState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!(await allowRequest(`login:${await clientIp()}:${email}`, 8, 900))) {
    return { error: "Too many attempts. Please wait 15 minutes and try again." };
  }
  const password = String(formData.get("password") ?? "");
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  // Same message whether the email or the password is wrong, so accounts cannot be probed.
  const ok = user ? await verifyPassword(password, user.passwordHash) : false;
  if (!user || !ok) return { error: "Email or password is not right." };
  await upgradePasswordHashIfLegacy(user.id, password, user.passwordHash);
  await createSession(user.id);
  redirect(user.role === "admin" ? "/admin" : "/account");
}

export async function logout() {
  await destroySession();
  redirect("/");
}

export async function updateProfile(_prev: AccountState, formData: FormData): Promise<AccountState> {
  const user = await requireCustomer();
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  if (name.length < 2) return { error: "Please enter your name." };
  if (phone && !/^(\+?234|0)[789]\d{9}$/.test(phone)) return { error: "Enter a Nigerian phone number." };
  await db.update(users).set({ name, phone: phone || null }).where(eq(users.id, user.id));
  return { success: "Your details are saved." };
}
