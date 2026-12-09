import { and, asc, desc, eq, gte, ilike, or, sql, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import type { ProductCategory } from "@/db/schema";

const { products } = schema;

export const PAGE_SIZE = 12;

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  dresses: "Dresses",
  tops: "Tops",
  skirts: "Skirts",
  playsuits: "Playsuits",
  "two-piece": "Two-piece sets",
};

export const COLLECTIONS = {
  new: "New arrivals",
  thrifted: "Thrifted",
  sale: "Discounted",
  clearance: "Clearance",
} as const;
export type Collection = keyof typeof COLLECTIONS;

export type ProductFilters = {
  category?: string;
  collection?: string;
  q?: string;
  sort?: string;
  page?: number;
  includeHidden?: boolean;
};

export function availableOf(p: { quantity: number; sold: number }) {
  return Math.max(0, p.quantity - p.sold);
}

export async function listProducts(filters: ProductFilters = {}) {
  const conditions: SQL[] = [];
  if (!filters.includeHidden) conditions.push(eq(products.status, "active"));
  if (filters.category && (Object.keys(CATEGORY_LABELS) as string[]).includes(filters.category)) {
    conditions.push(eq(products.category, filters.category as ProductCategory));
  }
  switch (filters.collection) {
    case "new":
      conditions.push(gte(products.createdAt, sql`now() - interval '30 days'`));
      break;
    case "thrifted":
      conditions.push(eq(products.condition, "thrifted"));
      break;
    case "sale":
      conditions.push(sql`${products.compareAtKobo} is not null`);
      break;
    case "clearance":
      conditions.push(eq(products.isClearance, true));
      break;
  }
  if (filters.q?.trim()) {
    const term = `%${filters.q.trim()}%`;
    conditions.push(or(ilike(products.name, term), ilike(products.description, term))!);
  }

  const order =
    filters.sort === "price-asc"
      ? [asc(products.priceKobo)]
      : filters.sort === "price-desc"
        ? [desc(products.priceKobo)]
        : [desc(products.createdAt)];

  const page = Math.max(1, filters.page ?? 1);
  const rows = await db
    .select()
    .from(products)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(...order)
    .limit(PAGE_SIZE + 1)
    .offset((page - 1) * PAGE_SIZE);

  return { items: rows.slice(0, PAGE_SIZE), hasMore: rows.length > PAGE_SIZE, page };
}

export async function getProductBySlug(slug: string) {
  const [row] = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  return row ?? null;
}

export async function getProductById(id: string) {
  const [row] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return row ?? null;
}

export async function getHomeProducts() {
  const newest = await db
    .select()
    .from(products)
    .where(eq(products.status, "active"))
    .orderBy(desc(products.createdAt))
    .limit(8);
  const thrifted = await db
    .select()
    .from(products)
    .where(and(eq(products.status, "active"), eq(products.condition, "thrifted")))
    .orderBy(desc(products.createdAt))
    .limit(4);
  return { newest, thrifted };
}
