// POST /api/webhooks/pix — stub idempotente por event_id (não chama PSP real).
export const runtime = "nodejs";
export const maxDuration = 15;

import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { resolveWsId } from "@/lib/resolveWs";
import { cookies } from "next/headers";

const processed = new Set<string>();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { event_id, type, data } = body as { event_id?: string; type?: string; data?: any };
    if (!event_id) return NextResponse.json({ error: "event_id obrigatório" }, { status: 400 });
    if (processed.has(event_id)) return NextResponse.json({ received: true, duplicate: true });
    processed.add(event_id);

    const jar = await cookies();
    const ws = jar.get("ws")?.value || "ws_demo";
    const wsId = await resolveWsId(ws);

    // Stub: registra o evento mas não altera saldo (Pix real faria conciliação via webhook assinado).
    await query(
      `insert into events (workspace_id, name, props) values ($1, $2, $3)`,
      [wsId, `pix:${type ?? "unknown"}`, JSON.stringify({ event_id, data })],
    );

    return NextResponse.json({ received: true, event_id });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
