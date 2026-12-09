/* eslint-disable no-console */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { eq, sql } from "drizzle-orm";
import { db, schema } from "./index";
import { hashPassword } from "../lib/auth";
import { SETTING_DEFAULTS } from "../lib/settings";

const { products, users, settings, orders, orderItems, payments, stockpiles, stockpileItems } = schema;

type SeedProduct = {
  slug: string;
  name: string;
  description: string;
  category: "dresses" | "tops" | "skirts" | "playsuits" | "two-piece";
  condition: "new" | "thrifted";
  priceNaira: number;
  compareAtNaira?: number;
  quantity: number;
  sold?: number;
  sizes: string[];
  measurements: { label: string; value: string }[];
  flaws?: string;
  isFeatured?: boolean;
  isClearance?: boolean;
};

const PRODUCTS: SeedProduct[] = [
  {
    slug: "blush-satin-midi-dress",
    name: "Blush Satin Midi Dress",
    description: "Fluid satin with a fitted bodice, a tie at the back and a soft midi length that moves well.",
    category: "dresses",
    condition: "new",
    priceNaira: 45000,
    quantity: 2,
    sold: 1,
    sizes: ["8", "10", "12", "14"],
    measurements: [
      { label: "Bust", value: "84 cm" },
      { label: "Waist", value: "66 cm" },
      { label: "Length", value: "118 cm" },
    ],
    isFeatured: true,
  },
  {
    slug: "ivory-rib-bodycon-dress",
    name: "Ivory Rib Bodycon Dress",
    description: "A close-fitting ribbed knit with a square neckline. Easy to dress up with heels or down with sneakers.",
    category: "dresses",
    condition: "new",
    priceNaira: 38000,
    quantity: 3,
    sizes: ["8", "10", "12"],
    measurements: [
      { label: "Bust", value: "82 cm" },
      { label: "Waist", value: "64 cm" },
      { label: "Length", value: "104 cm" },
    ],
  },
  {
    slug: "noir-wrap-dress",
    name: "Noir Wrap Dress",
    description: "Pre-loved wrap dress in a crepe weave. Carefully checked and cleaned before listing.",
    category: "dresses",
    condition: "thrifted",
    priceNaira: 28000,
    quantity: 1,
    sizes: ["10"],
    measurements: [
      { label: "Bust", value: "86 cm" },
      { label: "Waist", value: "70 cm" },
      { label: "Length", value: "110 cm" },
    ],
    flaws: "Small mark on the lower hem, visible in the detail photo.",
  },
  {
    slug: "vintage-floral-maxi-dress",
    name: "Vintage Floral Maxi Dress",
    description: "A thrifted maxi with a soft drape and a pattern that is hard to find today.",
    category: "dresses",
    condition: "thrifted",
    priceNaira: 21000,
    quantity: 1,
    sizes: ["12"],
    measurements: [
      { label: "Bust", value: "92 cm" },
      { label: "Waist", value: "76 cm" },
      { label: "Length", value: "138 cm" },
    ],
    flaws: "Minor fading on the back panel.",
  },
  {
    slug: "almond-knit-top",
    name: "Almond Knit Top",
    description: "A fine-gauge knit with a relaxed fit and a neat crew neck. A reliable everyday layer.",
    category: "tops",
    condition: "new",
    priceNaira: 22000,
    quantity: 4,
    sizes: ["8", "10", "12", "14"],
    measurements: [
      { label: "Bust", value: "90 cm" },
      { label: "Length", value: "58 cm" },
    ],
  },
  {
    slug: "rose-puff-sleeve-blouse",
    name: "Rose Puff-Sleeve Blouse",
    description: "A thrifted blouse with gathered sleeves and a delicate button placket.",
    category: "tops",
    condition: "thrifted",
    priceNaira: 15000,
    compareAtNaira: 20000,
    quantity: 1,
    sizes: ["10"],
    measurements: [
      { label: "Bust", value: "88 cm" },
      { label: "Length", value: "60 cm" },
    ],
    isClearance: true,
  },
  {
    slug: "clay-pleated-midi-skirt",
    name: "Clay Pleated Midi Skirt",
    description: "Sun-pleated midi skirt with an elasticated waist. Moves beautifully when you walk.",
    category: "skirts",
    condition: "new",
    priceNaira: 26000,
    compareAtNaira: 34000,
    quantity: 2,
    sizes: ["8", "10", "12"],
    measurements: [
      { label: "Waist", value: "68 cm (stretches to 80)" },
      { label: "Length", value: "90 cm" },
    ],
  },
  {
    slug: "brown-satin-slip-skirt",
    name: "Brown Satin Slip Skirt",
    description: "Bias-cut slip skirt in a warm brown satin. Pre-loved.",
    category: "skirts",
    condition: "thrifted",
    priceNaira: 18000,
    quantity: 1,
    sold: 1,
    sizes: ["10"],
    measurements: [
      { label: "Waist", value: "70 cm" },
      { label: "Length", value: "78 cm" },
    ],
    flaws: "None found. Shown here as sold out.",
  },
  {
    slug: "beige-ribbed-playsuit",
    name: "Beige Ribbed Playsuit",
    description: "A ribbed playsuit with a tailored waist, a keyhole back and wide-leg trousers.",
    category: "playsuits",
    condition: "new",
    priceNaira: 32000,
    quantity: 3,
    sizes: ["6", "8", "10", "12"],
    measurements: [
      { label: "Bust", value: "84 cm" },
      { label: "Inside leg", value: "74 cm" },
    ],
    isFeatured: true,
  },
  {
    slug: "sand-linen-playsuit",
    name: "Sand Linen Playsuit",
    description: "Breathable linen with a tie waist. Clearance: last few pieces at a reduced price.",
    category: "playsuits",
    condition: "new",
    priceNaira: 36000,
    compareAtNaira: 45000,
    quantity: 1,
    sizes: ["10", "12"],
    measurements: [
      { label: "Bust", value: "86 cm" },
      { label: "Inside leg", value: "72 cm" },
    ],
    isClearance: true,
  },
  {
    slug: "cream-linen-two-piece",
    name: "Cream Linen Two-Piece",
    description: "Matching linen shirt and wide skirt. Thrifted, in lovely condition.",
    category: "two-piece",
    condition: "thrifted",
    priceNaira: 28000,
    quantity: 1,
    sizes: ["10", "12"],
    measurements: [
      { label: "Bust", value: "88 cm" },
      { label: "Skirt length", value: "84 cm" },
    ],
    flaws: "Light stain on the left cuff, shown in the detail photo.",
  },
  {
    slug: "espresso-two-piece-set",
    name: "Espresso Two-Piece Set",
    description: "A structured cropped top and high-waisted trousers in a rich espresso tone.",
    category: "two-piece",
    condition: "new",
    priceNaira: 52000,
    quantity: 2,
    sizes: ["8", "10", "12"],
    measurements: [
      { label: "Bust", value: "84 cm" },
      { label: "Trouser inside leg", value: "76 cm" },
    ],
  },
  {
    slug: "cream-chiffon-halter-playsuit",
    name: "Cream Chiffon Halter Playsuit",
    description: "Placeholder details: the description, measurements and final price are to be confirmed by Teeark.",
    category: "playsuits",
    condition: "new",
    priceNaira: 38000,
    quantity: 2,
    sizes: ["8", "10", "12"],
    measurements: [],
  },
  {
    slug: "terracotta-ruffle-sleeve-dress",
    name: "Terracotta Ruffle Sleeve Dress",
    description: "Placeholder details: the description, measurements and final price are to be confirmed by Teeark.",
    category: "dresses",
    condition: "new",
    priceNaira: 42000,
    quantity: 2,
    sizes: ["8", "10", "12"],
    measurements: [],
    isFeatured: true,
  },
  {
    slug: "chocolate-ruched-halter-maxi",
    name: "Chocolate Ruched Halter Maxi",
    description: "Placeholder details: the description, measurements and final price are to be confirmed by Teeark.",
    category: "dresses",
    condition: "new",
    priceNaira: 48000,
    quantity: 2,
    sizes: ["8", "10", "12"],
    measurements: [],
  },
  {
    slug: "blush-floral-chiffon-top",
    name: "Blush Floral Chiffon Top",
    description: "Placeholder details: the description, measurements and final price are to be confirmed by Teeark.",
    category: "tops",
    condition: "new",
    priceNaira: 26000,
    quantity: 3,
    sizes: ["8", "10", "12", "14"],
    measurements: [],
  },
  {
    slug: "golden-print-wrap-dress",
    name: "Golden Print Wrap Dress",
    description: "Placeholder details: the description, measurements and final price are to be confirmed by Teeark.",
    category: "dresses",
    condition: "new",
    priceNaira: 40000,
    quantity: 2,
    sizes: ["8", "10", "12"],
    measurements: [],
  },
];

const VIDEOS: Record<string, string> = Object.fromEntries(
  [
    "almond-knit-top",
    "vintage-floral-maxi-dress",
    "beige-ribbed-playsuit",
    "rose-puff-sleeve-blouse",
    "noir-wrap-dress",
    "cream-chiffon-halter-playsuit",
    "terracotta-ruffle-sleeve-dress",
    "chocolate-ruched-halter-maxi",
    "blush-floral-chiffon-top",
    "golden-print-wrap-dress",
  ].map((slug) => [
    slug,
    `/media/products/${slug}.mp4`,
  ]),
);

const PHOTOS: Record<string, string> = {
  "almond-knit-top": "/media/products/almond-knit-top.jpg",
  "vintage-floral-maxi-dress": "/media/products/vintage-floral-maxi-dress.jpg",
  "beige-ribbed-playsuit": "/media/products/beige-ribbed-playsuit.jpg",
  "rose-puff-sleeve-blouse": "/media/products/rose-puff-sleeve-blouse.jpg",
  "noir-wrap-dress": "/media/products/noir-wrap-dress.jpg",
  "cream-chiffon-halter-playsuit": "/media/products/cream-chiffon-halter-playsuit.jpg",
  "terracotta-ruffle-sleeve-dress": "/media/products/terracotta-ruffle-sleeve-dress.jpg",
  "chocolate-ruched-halter-maxi": "/media/products/chocolate-ruched-halter-maxi.jpg",
  "blush-floral-chiffon-top": "/media/products/blush-floral-chiffon-top.jpg",
  "golden-print-wrap-dress": "/media/products/golden-print-wrap-dress.jpg",
};

const SILHOUETTES: Record<SeedProduct["category"], string> = {
  dresses:
    '<path d="M200 110 C172 110 166 150 160 180 L118 432 L282 432 L240 180 C234 150 228 110 200 110 Z" fill="#6E4F3E" opacity=".28"/>',
  tops:
    '<path d="M150 130 L250 130 L300 200 L270 226 L256 196 L256 330 L144 330 L144 196 L130 226 L100 200 Z" fill="#6E4F3E" opacity=".28"/>',
  skirts:
    '<path d="M160 118 L240 118 L262 382 L138 382 Z" fill="#6E4F3E" opacity=".28"/>',
  playsuits:
    '<path d="M150 110 L250 110 L256 230 L272 392 L226 392 L200 290 L174 392 L128 392 L144 230 Z" fill="#6E4F3E" opacity=".28"/>',
  "two-piece":
    '<path d="M152 110 L248 110 L252 196 L148 196 Z" fill="#6E4F3E" opacity=".28"/><path d="M140 212 L260 212 L286 392 L114 392 Z" fill="#6E4F3E" opacity=".28"/>',
};

const PALETTES: [string, string][] = [
  ["#F6EEE5", "#E9B9B6"],
  ["#EADCCB", "#D9A29F"],
  ["#FBF6F0", "#E2C9B5"],
  ["#F3E6DA", "#C98C89"],
];

function placeholderSvg(product: SeedProduct, index: number) {
  const [a, b] = PALETTES[index % PALETTES.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" role="img" aria-label="${product.name} placeholder">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
  <rect width="400" height="500" fill="url(#g)"/>
  ${SILHOUETTES[product.category]}
  <text x="24" y="474" font-family="Georgia, serif" font-size="13" letter-spacing="3" fill="#6E4F3E">PLACEHOLDER · REPLACE IN ADMIN</text>
</svg>`;
}

const HERO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 900" role="img" aria-label="Teeark editorial placeholder">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6EEE5"/><stop offset="1" stop-color="#E9B9B6"/></linearGradient>
  </defs>
  <rect width="800" height="900" fill="url(#bg)"/>
  <path d="M170 900 L170 380 C170 200 260 110 400 110 C540 110 630 200 630 380 L630 900 Z" fill="#FBF6F0" opacity=".75"/>
  <path d="M400 230 C370 230 360 270 352 310 L300 640 L500 640 L448 310 C440 270 430 230 400 230 Z" fill="#6E4F3E" opacity=".3"/>
  <text x="400" y="820" text-anchor="middle" font-family="Georgia, serif" font-size="22" letter-spacing="6" fill="#6E4F3E">HERO PLACEHOLDER · REPLACE IN ADMIN</text>
</svg>`;

async function main() {
  // PRODUCTS_ONLY=1 adds the store settings, the admin account and the products, but no demo customer or order.
  const productsOnly = process.env.PRODUCTS_ONLY === "1";
  const root = path.join(process.cwd(), "public");
  mkdirSync(path.join(root, "products"), { recursive: true });
  writeFileSync(path.join(root, "hero.svg"), HERO_SVG);

  for (const [settingsKey, value] of Object.entries(SETTING_DEFAULTS)) {
    await db.insert(settings).values({ key: settingsKey, value }).onConflictDoNothing();
  }

  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@teeark.test";
  const adminPassword = process.env.ADMIN_PASSWORD ?? (productsOnly ? "" : "ChangeMe-Teeark-2026");
  if (productsOnly && !adminPassword) throw new Error("Set ADMIN_PASSWORD before running with PRODUCTS_ONLY=1.");
  await db
    .insert(users)
    .values({ email: adminEmail, name: "Teeark Admin", role: "admin", passwordHash: await hashPassword(adminPassword) })
    .onConflictDoNothing();

  const demoEmail = "demo@teeark.test";
  if (!productsOnly) {
  await db
    .insert(users)
    .values({
      email: demoEmail,
      name: "Amara Demo",
      phone: "2348000000001",
      role: "customer",
      passwordHash: await hashPassword("Demo-Teeark-2026"),
    })
    .onConflictDoNothing();
  }

  const productRows: { id: string; slug: string; name: string; priceKobo: number }[] = [];
  for (const [index, p] of PRODUCTS.entries()) {
    // Real photos from the supplied media pack; other products keep placeholder artwork until photos are uploaded.
    const imagePath = PHOTOS[p.slug] ?? `/products/${p.slug}.svg`;
    writeFileSync(path.join(root, "products", `${p.slug}.svg`), placeholderSvg(p, index));
    const row = {
      slug: p.slug,
      name: p.name,
      description: p.description,
      category: p.category,
      condition: p.condition,
      priceKobo: p.priceNaira * 100,
      compareAtKobo: p.compareAtNaira ? p.compareAtNaira * 100 : null,
      quantity: p.quantity,
      sold: p.sold ?? 0,
      sizes: p.sizes,
      measurements: p.measurements,
      flaws: p.flaws ?? null,
      images: [imagePath],
      videoUrl: VIDEOS[p.slug] ?? null,
      isFeatured: Boolean(p.isFeatured),
      isClearance: Boolean(p.isClearance),
      status: "active" as const,
    };
    const [saved] = await db
      .insert(products)
      .values(row)
      .onConflictDoUpdate({ target: products.slug, set: { name: row.name, priceKobo: row.priceKobo, images: row.images, videoUrl: row.videoUrl } })
      .returning({ id: products.id, slug: products.slug, name: products.name, priceKobo: products.priceKobo });
    productRows.push(saved);
  }

  if (!productsOnly) {
  // A demo paid order and stockpile for the registered demo customer, so the account pages show real data.
  const [demo] = await db.select().from(users).where(eq(users.email, demoEmail)).limit(1);
  const existingDemoOrder = await db.select().from(orders).where(eq(orders.ref, "TK-DEMO0001")).limit(1);
  if (existingDemoOrder.length === 0) {
    const dress = productRows.find((p) => p.slug === "blush-satin-midi-dress")!;
    const [order] = await db
      .insert(orders)
      .values({
        ref: "TK-DEMO0001",
        userId: demo.id,
        email: demoEmail,
        fullName: "Amara Demo",
        phone: "2348000000001",
        fulfilment: "delivery",
        deliveryDate: "2026-12-05",
        address: "12 Admiralty Way, Lekki, Lagos",
        subtotalKobo: dress.priceKobo,
        deliveryFeeKobo: 150000,
        totalKobo: dress.priceKobo + 150000,
        status: "paid",
        stockpileRequested: true,
        paidAt: new Date("2026-12-03T10:00:00Z"),
      })
      .returning();
    await db.insert(orderItems).values({
      orderId: order.id,
      productId: dress.id,
      name: dress.name,
      size: "10",
      unitPriceKobo: dress.priceKobo,
      qty: 1,
    });
    await db.insert(payments).values({
      orderId: order.id,
      provider: "simulated",
      providerRef: "SIM-TK-DEMO0001",
      amountKobo: dress.priceKobo + 150000,
      status: "success",
    });
    const [sp] = await db
      .insert(stockpiles)
      .values({ userId: demo.id, startedOn: "2026-12-03", expiresOn: "2027-01-03", status: "active" })
      .returning();
    await db.insert(stockpileItems).values({
      stockpileId: sp.id,
      orderId: order.id,
      productId: dress.id,
      name: dress.name,
      size: "10",
      qty: 1,
    });
  }

  }
  await db.execute(sql`select 1`);
  console.log(`Seeded ${productRows.length} products and admin ${adminEmail}${productsOnly ? "" : `, demo customer ${demoEmail}`}.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
