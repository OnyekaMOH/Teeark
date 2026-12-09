"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { readCart, writeCart } from "@/lib/cart";
import { availableOf, getProductById } from "@/lib/catalog";

/**
 * Adding to the bag does NOT reserve stock. We only check that the piece is still on the shelf now.
 * Stock is taken when payment is verified.
 */
export async function addToCart(formData: FormData) {
  const productId = String(formData.get("productId") ?? "");
  const size = String(formData.get("size") ?? "") || null;
  const product = await getProductById(productId);
  if (!product || product.status !== "active") redirect(`/shop?notice=unavailable`);

  if (product.sizes.length > 0 && (!size || !product.sizes.includes(size))) {
    redirect(`/shop/${product.slug}?error=size`);
  }

  const lines = await readCart();
  const existing = lines.find((l) => l.productId === productId && l.size === size);
  const currentQty = existing?.qty ?? 0;
  if (currentQty + 1 > availableOf(product)) {
    redirect(`/shop/${product.slug}?error=sold`);
  }

  const next = existing
    ? lines.map((l) => (l === existing ? { ...l, qty: l.qty + 1 } : l))
    : [...lines, { productId, size, qty: 1 }];
  await writeCart(next);
  revalidatePath("/", "layout");
  redirect("/cart");
}

export async function removeFromCart(formData: FormData) {
  const productId = String(formData.get("productId") ?? "");
  const size = String(formData.get("size") ?? "") || null;
  const lines = await readCart();
  await writeCart(lines.filter((l) => !(l.productId === productId && l.size === size)));
  revalidatePath("/", "layout");
  redirect("/cart");
}
