import { cookies } from "next/headers";

/**
 * Guests can view an order only from the browser that placed it, or after confirming the order email
 * on the Track page. We remember recent order refs in a cookie (never the email, never in the URL).
 */
const COOKIE = "teeark_orders";
const MAX = 10;

export async function grantOrderAccess(ref: string) {
  const jar = await cookies();
  const current = readRefs(jar.get(COOKIE)?.value);
  const next = [ref, ...current.filter((r) => r !== ref)].slice(0, MAX);
  jar.set(COOKIE, JSON.stringify(next), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function hasGuestOrderAccess(ref: string): Promise<boolean> {
  const jar = await cookies();
  return readRefs(jar.get(COOKIE)?.value).includes(ref);
}

function readRefs(raw: string | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}
