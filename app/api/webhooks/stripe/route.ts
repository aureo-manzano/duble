// POST /api/webhooks/stripe — valida assinatura (quando configurada) e credita.
// Idempotente por event_id (tabela events, unique por name por workspace via insert).
export const runtime = "nodejs";
export const maxDuration = 30;

import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { query } from "@/lib/db";
import { resolveWsId } from "@/lib/resolveWs";
import { credit } from "@/lib/workspace";

function verifyStripeSignature(payload: string, sigHeader: string | null, secret: string): boolean {
  if (!sigHeader) return false;
  const parts = Object.fromEntries(sigHeader.split(",").map((p) => {
    const [k, ...rest] = p.split("=");
    return [k, rest.join("=")];
  }));
  const t = parts["t"];
  const v1 = parts["v1"];
  if (!t || !v1) return false;
  const signed = `${t}.${payload}`;
  const expected = createHmac("sha256", secret).update(signed).digest("hex");
  try {
    const a = Buffer.from(expected, "hex");
    const b = Buffer.from(v1, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
  } catch { return false; }
}

export async function POST(req: Request) {
  try {
    const raw = await req.text();
    const signature = req.headers.get("stripe-signature");
    const secret = process.env.STRIPE_WEBHOOK_SECRET;

    if (secret) {
      const ok = verifyStripeSignature(raw, signature, secret);
      if (!ok) return NextResponse.json({ error: "assinatura inválida" }, { status: 400 });
    }

    const body = JSON.parse(raw) as { id?: string; event_id?: string; type?: string; data?: { object?: { metadata?: { workspace_id?: string; credits?: string }; client_reference_id?: string; amount_total?: number } } };
    const eventId = body.id || body.event_id;
    const type = body.type ?? "unknown";
    if (!eventId) return NextResponse.json({ error: "event_id obrigatório" }, { status: 400 });

    const meta = body.data?.object?.metadata ?? {};
    const wsHint = meta.workspace_id || body.data?.object?.client_reference_id || "ws_demo";
    const wsId = await resolveWsId(wsHint);

    const { rowCount } = await query(
      `insert into events (workspace_id, name, props)
       values ($1, $2, $3)
       on conflict do nothing
       returning id`,
      [wsId, `stripe:${eventId}`, JSON.stringify({ type, meta, hasSignature: Boolean(signature) })],
    );
    if (rowCount === 0) return NextResponse.json({ received: true, duplicate: true });

    // Credita quando checkout concluiu.
    let credited = 0;
    if (type === "checkout.session.completed") {
      const credits = Number(meta.credits ?? 0);
      if (Number.isFinite(credits) && credits > 0) {
        await credit(wsId, credits, "topup_stripe", null);
        credited = credits;
      }
    }

    return NextResponse.json({ received: true, event_id: eventId, credited, mode: secret ? "verified" : "stub" });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
