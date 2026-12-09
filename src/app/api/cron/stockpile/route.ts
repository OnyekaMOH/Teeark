import { NextResponse } from "next/server";
import { runStockpileCheck } from "@/lib/stockpile";


/** Run daily (e.g. Vercel Cron or a host scheduler). Requires Authorization: Bearer CRON_SECRET. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const result = await runStockpileCheck();
  return NextResponse.json({ ok: true, ...result });
}
