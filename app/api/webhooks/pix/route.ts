// POST /api/webhooks/pix — formato OpenPix {event, data{charge{correlationID,status,value}}}.
// Validação: HMAC sha256 hex do corpo bruto com OPENPIX_WEBHOOK_SECRET no header x-webhook-signature.
// Idempotente como o webhook stripe: insert events on conflict; credita só em COMPLETED/PAID.
export const runtime = "nodejs";
export const maxDuration = 30;

import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { query } from "@/lib/db";
import { resolveWsId } from "@/lib/resolveWs";
import { credit } from "@/lib/workspace";

const PAGOS = new Set(["COMPLETED", "PAID"]);

function verify(secret: string, raw: string, sig: string | null): boolean {
  if (!sig) return false;
  const expected = createHmac("sha256", secret).update(raw).digest("hex");
  try { const a=Buffer.from(expected,"hex"); const b=Buffer.from(sig,"hex"); return a.length===b.length && timingSafeEqual(a,b); } catch { return false; }
}

type CorpoOpenPix = {
  event?: unknown;
  data?: { charge?: { correlationID?: unknown; status?: unknown; value?: unknown } };
};

export async function POST(req: Request) {
  try {
    const raw = await req.text();
    const sig = req.headers.get("x-webhook-signature");
    const secret = process.env.OPENPIX_WEBHOOK_SECRET;
    if (secret && !verify(secret, raw, sig)) return NextResponse.json({ error: "assinatura inválida" }, { status: 400 });

    const body = JSON.parse(raw) as CorpoOpenPix;
    const charge = body.data?.charge;
    const correlationID = typeof charge?.correlationID === "string" ? charge.correlationID : "";
    if (!correlationID) return NextResponse.json({ error: "correlationID obrigatório" }, { status: 400 });
    const status = typeof charge?.status === "string" ? charge.status : "";

    // Workspace e créditos vieram do intent gravado por /api/pix/charge (name = pix:<correlationID>).
    const { rows } = await query<{ workspace_id: string; props: { credits?: number } | null }>(
      `select workspace_id, props from events where name = $1`,
      [`pix:${correlationID}`],
    );
    const wsId = rows[0]?.workspace_id ?? (await resolveWsId("ws_demo"));

    const { rowCount } = await query(
      `insert into events (workspace_id, name, props) values ($1,$2,$3) on conflict do nothing returning id`,
      [wsId, `pix:webhook:${correlationID}:${status}`, JSON.stringify({ event: body.event ?? null, status, hasSignature: Boolean(sig) })],
    );
    if (rowCount === 0) return NextResponse.json({ received: true, duplicate: true });

    let credited = 0;
    const credits = Number(rows[0]?.props?.credits ?? 0);
    if (PAGOS.has(status) && Number.isFinite(credits) && credits > 0) {
      await credit(wsId, credits, "topup_pix", correlationID);
      credited = credits;
    }
    return NextResponse.json({ received: true, correlationID, credited, mode: secret ? "verified" : "stub" });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}