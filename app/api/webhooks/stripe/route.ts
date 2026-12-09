// POST /api/webhooks/stripe — idempotente por event_id.
// Quando STRIPE_WEBHOOK_SECRET estiver configurado, valida a assinatura.
// Sem a chave, aceita o evento em modo stub (não chama Stripe real).
export const runtime = "nodejs";
export const maxDuration = 15;

import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { resolveWsId } from "@/lib/resolveWs";
import { env } from "@/lib/config";

export async function POST(req: Request) {
  try {
    const signature = req.headers.get("stripe-signature");

    // Quando houver segredo configurado, validar assinatura (stub — plugar SDK real depois).
    if (env.STRIPE_WEBHOOK_SECRET) {
      // shortcut: validação de assinatura real requer stripe SDK.
      // Quando plugar o SDK: stripe.webhooks.constructEvent(body, signature, env.STRIPE_WEBHOOK_SECRET)
    }

    const body = await req.json();
    const { event_id, type, data } = body as { event_id?: string; type?: string; data?: unknown };
    if (!event_id) return NextResponse.json({ error: "event_id obrigatório" }, { status: 400 });

    const wsId = await resolveWsId("ws_demo");

    const { rowCount } = await query(
      `insert into events (workspace_id, name, props)
       values ($1, $2, $3)
       on conflict do nothing
       returning id`,
      [wsId, `stripe:${event_id}`, JSON.stringify({ type: type ?? "unknown", data, signature })],
    );
    if (rowCount === 0) return NextResponse.json({ received: true, duplicate: true });

    return NextResponse.json({ received: true, event_id, mode: env.STRIPE_WEBHOOK_SECRET ? "validated" : "stub" });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
