// POST /api/pix/charge — cria cobrança PIX (OpenPix). Sem credenciais, 503. Sem sessão em produção, 401.
export const runtime = "nodejs";
export const maxDuration = 30;

import { NextResponse } from "next/server";
import { PACKS } from "@/lib/packs";
import { criarCobrancaPix } from "@/lib/pix";
import { getWs } from "@/lib/workspace";
import { query } from "@/lib/db";
import { hasPix } from "@/lib/config";

export async function POST(req: Request) {
  try {
    if (!hasPix()) return NextResponse.json({ error: "Pix não configurado." }, { status: 503 });
    const ws = await getWs(); // em produção sem sessão → throw "Não autenticado"
    const body = (await req.json().catch(() => ({}))) as { credits?: number; pack?: number };
    const credits = Number(body.credits ?? body.pack ?? 10);
    const pack = PACKS[credits];
    if (!pack) return NextResponse.json({ error: "Pacote inválido. Use 10,30,100,300." }, { status: 400 });

    const cobranca = await criarCobrancaPix({
      credits,
      workspaceId: ws.workspace_id,
      amountCents: pack.amountCents,
    });

    // Registra intent do webhook: idempotente pelo correlationID (unique index ws+name).
    await query(
      `insert into events (workspace_id, name, props) values ($1,$2,$3) on conflict do nothing`,
      [ws.workspace_id, `pix:${cobranca.correlationID}`, JSON.stringify({ type: "charge", credits, amountCents: pack.amountCents })],
      ws.workspace_id,
    );

    return NextResponse.json({
      paymentLinkURL: cobranca.paymentLinkURL,
      qrCodeImage: cobranca.qrCodeImage,
      correlationID: cobranca.correlationID,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg === "Não autenticado") return NextResponse.json({ error: msg }, { status: 401 });
    if (msg === "Pix não configurado." || msg.startsWith("Pix não configurado")) {
      return NextResponse.json({ error: "Pix não configurado." }, { status: 503 });
    }
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}