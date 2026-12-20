export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { env } from "@/lib/config";

export async function GET() {
  const checks = {
    database: Boolean(process.env.DATABASE_URL),
    stripe: Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET),
    pix: Boolean(process.env.PIX_PSP_KEY && process.env.PIX_WEBHOOK_SECRET),
    elevenlabs: Boolean(process.env.ELEVENLABS_API_KEY),
    lipsync: Boolean(process.env.SYNC_API_KEY || process.env.HEDRA_API_KEY),
    blob: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    auth: Boolean(process.env.AUTH_SECRET),
    cron: Boolean(process.env.CRON_SECRET),
  };
  const ok = checks.database;
  return NextResponse.json({
    ok,
    service: "orkestrion",
    env: process.env.NODE_ENV ?? 'development',
    checks,
    ready: {
      videoCloud: checks.elevenlabs && checks.blob,
      paymentsStripe: checks.stripe,
      paymentsPix: checks.pix,
      authReal: checks.auth,
    },
    ts: new Date().toISOString(),
  });
}
