// POST /api/webhooks/pix — idempotente; credita quando pago (modo stub/verificado por segredo).
export const runtime = "nodejs";
export const maxDuration = 30;

import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { query } from "@/lib/db";
import { resolveWsId } from "@/lib/resolveWs";
import { credit } from "@/lib/workspace";

function verify(secret: string, raw: string, sig: string | null): boolean {
  if (!sig) return false;
  const expected = createHmac("sha256", secret).update(raw).digest("hex");
  try { const a=Buffer.from(expected,"hex"); const b=Buffer.from(sig,"hex"); return a.length===b.length && timingSafeEqual(a,b); } catch { return false; }
}

export async function POST(req: Request) {
  try {
    const raw = await req.text();
    const sig = req.headers.get("x-webhook-signature") || req.headers.get("x-signature");
    const secret = process.env.PIX_WEBHOOK_SECRET;
    if (secret && !verify(secret, raw, sig)) return NextResponse.json({ error: "assinatura inválida" }, { status: 400 });

    const body = JSON.parse(raw) as { event_id?: string; id?: string; type?: string; status?: string; data?: { workspace_id?: string; credits?: number; status?: string } };
    const eventId = body.event_id || body.id;
    if (!eventId) return NextResponse.json({ error: "event_id obrigatório" }, { status: 400 });
    const wsId = await resolveWsId(body.data?.workspace_id || "ws_demo");

    const { rowCount } = await query(
      `insert into events (workspace_id, name, props) values ($1,$2,$3) on conflict do nothing returning id`,
      [wsId, `pix:${eventId}`, JSON.stringify({ type: body.type ?? body.status, data: body.data, hasSignature: Boolean(sig) })],
    );
    if (rowCount === 0) return NextResponse.json({ received: true, duplicate: true });

    let credited = 0;
    const paid = (body.type === "payment.confirmed" || body.status === "paid" || body.data?.status === "paid");
    const credits = Number(body.data?.credits ?? 0);
    if (paid && Number.isFinite(credits) && credits > 0) { await credit(wsId, credits, "topup_pix", null); credited = credits; }
    return NextResponse.json({ received: true, event_id: eventId, credited, mode: secret ? "verified" : "stub" });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
