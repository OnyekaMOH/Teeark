"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq, and, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { PRODUCT_CATEGORIES } from "@/db/schema";
import { nairaToKobo, slugify } from "@/lib/format";
import { saveProductImages } from "@/lib/uploads";
import { audit } from "@/lib/audit";

export type ProductFormState = { error?: string };

const { products } = schema;

const fields = z.object({
  name: z.string().trim().min(2, "Enter the product name."),
  category: z.enum(PRODUCT_CATEGORIES, { message: "Choose a category." }),
  condition: z.enum(["new", "thrifted"]),
  priceNaira: z.coerce.number().positive("Price must be more than ₦0."),
  compareAtNaira: z.union([z.coerce.number().positive(), z.literal("")]).optional(),
  quantity: z.coerce.number().int().min(0, "Quantity cannot be negative.").max(500),
  sizes: z.string().optional(),
  description: z.string().trim().max(3000).optional(),
  measurements: z.string().optional(),
  flaws: z.string().trim().max(1000).optional(),
  status: z.enum(["active", "hidden", "archived"]),
  isFeatured: z.string().optional(),
  isClearance: z.string().optional(),
  keepImages: z.string().optional(),
});

function parseMeasurements(raw: string | undefined) {
  return (raw ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, ...rest] = line.split(":");
      return { label: label.trim(), value: rest.join(":").trim() || "-" };
    })
    .slice(0, 12);
}

function parseSizes(raw: string | undefined) {
  return [...new Set((raw ?? "").split(",").map((s) => s.trim().toUpperCase()).filter(Boolean))].slice(0, 12);
}

async function uniqueSlug(base: string, excludeId?: string) {
  let slug = slugify(base) || "piece";
  let n = 2;
  while (true) {
    const clash = await db
      .select({ id: products.id })
      .from(products)
      .where(excludeId ? and(eq(products.slug, slug), ne(products.id, excludeId)) : eq(products.slug, slug))
      .limit(1);
    if (clash.length === 0) return slug;
    slug = `${slugify(base)}-${n++}`;
  }
}

export async function saveProduct(_prev: ProductFormState, formData: FormData): Promise<ProductFormState> {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "") || null;
  const parsed = fields.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  const data = parsed.data;

  const sizes = parseSizes(data.sizes);
  if (data.condition === "thrifted" && data.quantity > 1) {
    return { error: "Thrifted pieces are one of a kind. Set the quantity to 1." };
  }
  const compareAt = typeof data.compareAtNaira === "number" ? nairaToKobo(data.compareAtNaira) : null;
  const priceKobo = nairaToKobo(data.priceNaira);
  if (compareAt !== null && compareAt <= priceKobo) {
    return { error: "The was-price must be higher than the sale price, or left empty." };
  }

  let images: string[] = [];
  try {
    const uploaded = await saveProductImages(formData.getAll("photos").filter((f): f is File => f instanceof File));
    const keep = formData.getAll("keepImages").map(String);
    images = [...keep, ...uploaded].slice(0, 8);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Photos could not be saved." };
  }
  if (images.length === 0) return { error: "Add at least one photo." };

  const values = {
    name: data.name,
    description: data.description ?? "",
    category: data.category,
    condition: data.condition,
    priceKobo,
    compareAtKobo: compareAt,
    quantity: data.quantity,
    sizes,
    measurements: parseMeasurements(data.measurements),
    flaws: data.condition === "thrifted" ? (data.flaws || null) : null,
    images,
    status: data.status,
    isFeatured: data.isFeatured === "on",
    isClearance: data.isClearance === "on",
    updatedAt: new Date(),
  };

  if (id) {
    const [existing] = await db.select().from(products).where(eq(products.id, id)).limit(1);
    if (!existing) return { error: "This product no longer exists." };
    if (data.quantity < existing.sold) {
      return { error: `Quantity cannot be lower than the ${existing.sold} already sold.` };
    }
    const slug = existing.name === data.name ? existing.slug : await uniqueSlug(data.name, id);
    await db.update(products).set({ ...values, slug }).where(eq(products.id, id));
    await audit(admin, "product.update", "product", id, { name: data.name, priceKobo, quantity: data.quantity, status: data.status });
  } else {
    const slug = await uniqueSlug(data.name);
    const [created] = await db.insert(products).values({ ...values, slug }).returning({ id: products.id });
    await audit(admin, "product.create", "product", created.id, { name: data.name, priceKobo, quantity: data.quantity });
  }

  revalidatePath("/", "layout");
  redirect("/admin/products?saved=1");
}

export async function adjustStock(formData: FormData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id"));
  const delta = Number(formData.get("delta"));
  if (!Number.isInteger(delta) || delta === 0) return;
  // Never let quantity drop below what has already sold.
  await db.execute(sql`
    UPDATE products
    SET quantity = GREATEST(sold, quantity + ${delta}), updated_at = now()
    WHERE id = ${id} AND condition = 'new' OR (id = ${id} AND condition = 'thrifted' AND ${delta} < 0)
  `);
  await audit(admin, "product.stock_adjust", "product", id, { delta });
  revalidatePath("/admin/products");
  revalidatePath("/", "layout");
}

export async function setProductStatus(formData: FormData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id"));
  const status = formData.get("status") === "hidden" ? "hidden" : "active";
  await db.update(products).set({ status, updatedAt: new Date() }).where(eq(products.id, id));
  await audit(admin, "product.visibility", "product", id, { status });
  revalidatePath("/admin/products");
  revalidatePath("/", "layout");
}
