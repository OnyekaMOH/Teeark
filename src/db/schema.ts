import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const ORDER_STATUSES = [
  "awaiting_payment",
  "payment_failed",
  "paid",
  "fulfilled",
  "cancelled",
  "refund_required",
  "refunded",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PRODUCT_CATEGORIES = ["dresses", "tops", "skirts", "playsuits", "two-piece"] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

const now = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  phone: text("phone"),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["customer", "admin"] }).notNull().default("customer"),
  createdAt: now(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(), // sha256 of the cookie token; the raw token is never stored
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: now(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    category: text("category", { enum: PRODUCT_CATEGORIES }).notNull(),
    condition: text("condition", { enum: ["new", "thrifted"] }).notNull(),
    priceKobo: integer("price_kobo").notNull(),
    compareAtKobo: integer("compare_at_kobo"),
    quantity: integer("quantity").notNull().default(1),
    sold: integer("sold").notNull().default(0),
    sizes: text("sizes").array().notNull().default(sql`'{}'::text[]`),
    measurements: jsonb("measurements")
      .$type<{ label: string; value: string }[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    flaws: text("flaws"),
    images: text("images").array().notNull().default(sql`'{}'::text[]`),
    videoUrl: text("video_url"),
    status: text("status", { enum: ["active", "hidden", "archived"] }).notNull().default("active"),
    isFeatured: boolean("is_featured").notNull().default(false),
    isClearance: boolean("is_clearance").notNull().default(false),
    createdAt: now(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("products_category_idx").on(t.category), index("products_status_idx").on(t.status)],
);

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ref: text("ref").notNull().unique(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    email: text("email").notNull(),
    fullName: text("full_name").notNull(),
    phone: text("phone").notNull(),
    fulfilment: text("fulfilment", { enum: ["delivery", "pickup"] }).notNull(),
    deliveryDate: date("delivery_date"),
    address: text("address"),
    subtotalKobo: integer("subtotal_kobo").notNull(),
    deliveryFeeKobo: integer("delivery_fee_kobo").notNull().default(0),
    totalKobo: integer("total_kobo").notNull(),
    status: text("status", { enum: ORDER_STATUSES }).notNull().default("awaiting_payment"),
    stockpileRequested: boolean("stockpile_requested").notNull().default(false),
    failureReason: text("failure_reason"),
    createdAt: now(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
  },
  (t) => [index("orders_status_idx").on(t.status), index("orders_delivery_idx").on(t.deliveryDate)],
);

export const orderItems = pgTable("order_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  productId: uuid("product_id").references(() => products.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  size: text("size"),
  unitPriceKobo: integer("unit_price_kobo").notNull(),
  qty: integer("qty").notNull(),
});

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
    provider: text("provider").notNull(),
    providerRef: text("provider_ref").notNull().unique(),
    amountKobo: integer("amount_kobo").notNull(),
    status: text("status", { enum: ["initialized", "success", "failed"] }).notNull().default("initialized"),
    raw: jsonb("raw"),
    createdAt: now(),
  },
  (t) => [index("payments_order_idx").on(t.orderId)],
);

export const stockpiles = pgTable(
  "stockpiles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    status: text("status", { enum: ["active", "expired", "collected", "closed"] }).notNull().default("active"),
    startedOn: date("started_on").notNull(),
    expiresOn: date("expires_on").notNull(),
    createdAt: now(),
  },
  (t) => [
    // A customer can have only one active stockpile period at a time.
    uniqueIndex("one_active_stockpile_per_user").on(t.userId).where(sql`status = 'active'`),
    index("stockpiles_expiry_idx").on(t.expiresOn),
  ],
);

export const stockpileItems = pgTable("stockpile_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  stockpileId: uuid("stockpile_id").notNull().references(() => stockpiles.id, { onDelete: "cascade" }),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "set null" }),
  productId: uuid("product_id").references(() => products.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  size: text("size"),
  qty: integer("qty").notNull().default(1),
  addedAt: now(),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  channel: text("channel", { enum: ["email", "whatsapp", "admin"] }).notNull(),
  recipient: text("recipient").notNull(),
  event: text("event").notNull(),
  body: text("body").notNull(),
  status: text("status", { enum: ["queued", "sent", "failed"] }).notNull().default("queued"),
  createdAt: now(),
});

/** Fixed-window request counter used to slow down brute-force and abuse. */
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull().defaultNow(),
});

/** Who changed what in the admin, and when. Kept for accountability. */
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
    actorEmail: text("actor_email"),
    action: text("action").notNull(),
    entity: text("entity").notNull(),
    entityId: text("entity_id"),
    detail: jsonb("detail"),
    ip: text("ip"),
    createdAt: now(),
  },
  (t) => [index("audit_created_idx").on(t.createdAt)],
);
