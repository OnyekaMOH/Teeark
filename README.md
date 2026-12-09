# Teeark web store

Next.js 16 (App Router) · PostgreSQL · Drizzle ORM · Tailwind CSS v4

## Run it locally

```bash
npm install
npm run db:push     # create the tables
npm run db:seed     # sample products, admin and demo customer
npm run dev         # http://localhost:3000
```

Environment (see `.env.local`):

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `PAYSTACK_SECRET_KEY` | Leave empty for the built-in test payment page. Add a `sk_test_…` key to use Paystack. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used by the seed to create the admin account |
| `CRON_SECRET` | Protects `/api/cron/stockpile` (daily stockpile expiry check) |

## Demo accounts (seeded)

- Admin: `admin@teeark.test` / value of `ADMIN_PASSWORD` (default in `.env.local`)
- Customer with a stockpile: `demo@teeark.test` / `Demo-Teeark-2026`

## Where things are

- Storefront: `src/app/(store)/` (home, shop, product, bag, checkout, track, account, policies, contact)
- Admin dashboard: `/admin` (products, orders, stockpiles, deliveries, settings)
- Business rules: `src/lib/` (`orders.ts` payments and stock, `stockpile.ts` one-month deadlines, `delivery.ts` Friday 7pm to Saturday cut-off, `catalog.ts` filters)
- Schema: `src/db/schema.ts`

## Rules built in

- Adding to the bag never reserves stock. Stock is deducted only when a payment is verified, in one database transaction with a conditional update, so two customers cannot both buy the last piece.
- A customer who pays for a piece that sold out first is marked "Refund needed" for an admin to refund.
- Stockpile deadline = one calendar month from the first stockpiled purchase. Later purchases share it. No extensions.
- Delivery is Saturday only. Requests close Friday 19:00 Africa/Lagos; later requests go to the next Saturday.
- Paystack webhooks are signature-checked and the payment is re-verified with Paystack before any order is marked paid.

## Before going live

- Replace the placeholder artwork with real product photos (admin upload). Production needs object storage (S3, Cloudinary or Vercel Blob) instead of `public/uploads`.
- Connect email and WhatsApp sending. Notifications are stored in the `notifications` table as `queued` until a provider is wired in.
- Write the final stockpile and returns terms (see `/policies`).
