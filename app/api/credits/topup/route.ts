// POST /api/credits/topup — adiciona créditos.
export const runtime = "nodejs";
export const maxDuration = 15;

import { cookies } from "next/headers";
import { verifyWs, WS_COOKIE } from "@/lib/auth-sign";
import { NextResponse } from "next/server";
import { credit } from "@/lib/workspace";
import { resolveWsId } from "@/lib/resolveWs";

export async function POST(req: Request) {
  // Compra real ainda não ligada: sem pagamento não há crédito.
  if (process.env.CREDITS_TOPUP_ENABLED !== "1") {
    return NextResponse.json({ error: "Compra de créditos em breve." }, { status: 503 });
  }
  try {
    // Idempotency-Key: aceita e ecoa; sem store de resultado (single-process local).
    const idemKey = req.headers.get("idempotency-key");
    const jar = await cookies();
    const ws = verifyWs(jar.get(WS_COOKIE)?.value) || "ws_demo";
    const wsIdRes = await resolveWsId(ws);
    const { pack = 10 } = await req.json();
    const bal = await credit(wsIdRes, Number(pack), "topup", null);
    return NextResponse.json({ credits: bal, ...(idemKey ? { idempotency_key: idemKey } : {}) });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
