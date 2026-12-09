import { cookies } from "next/headers";

// The cart lives in a cookie. Adding an item never reserves stock; only a verified payment does.
export type CartLine = { productId: string; size: string | null; qty: number };

const COOKIE = "teeark_cart";
const MAX_LINES = 25;

function isLine(value: unknown): value is CartLine {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.productId === "string" &&
    (typeof v.size === "string" || v.size === null) &&
    Number.isInteger(v.qty) &&
    (v.qty as number) > 0 &&
    (v.qty as number) <= 10
  );
}

export async function readCart(): Promise<CartLine[]> {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isLine).slice(0, MAX_LINES) : [];
  } catch {
    return [];
  }
}

export async function writeCart(lines: CartLine[]) {
  const jar = await cookies();
  if (lines.length === 0) {
    jar.delete(COOKIE);
    return;
  }
  jar.set(COOKIE, JSON.stringify(lines.slice(0, MAX_LINES)), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}
