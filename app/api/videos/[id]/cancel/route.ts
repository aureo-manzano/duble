// POST /api/videos/[id]/cancel — cancela e estorna se não chegou a compose.
export const runtime = "nodejs";
export const maxDuration = 15;

import { cookies } from "next/headers";
import { verifyWs, WS_COOKIE } from "@/lib/auth-sign";
import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { resolveWsId } from "@/lib/resolveWs";
import { credit } from "@/lib/workspace";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const jar = await cookies();
    const ws = verifyWs(jar.get(WS_COOKIE)?.value) || "ws_demo";
    const wsIdRes = await resolveWsId(ws);
    const { rows } = await query<{ status: string }>(`select status from videos where id = $1`, [id]);
    if (rows.length === 0) return NextResponse.json({ error: "não encontrado" }, { status: 404 });
    const st = rows[0].status;
    // Idempotente: reenviar cancel num vídeo já canceled não duplica refund nem muda estado.
    if (st === "canceled") return NextResponse.json({ ok: true });
    const bloqueado = ["composing","encoding","uploading","ready","failed"].includes(st);
    if (bloqueado) return NextResponse.json({ ok: false, reason: "não é possível cancelar neste estágio" }, { status: 400 });
    await query(`update videos set status = 'canceled', updated_at = now() where id = $1`, [id]);
    try { await credit(wsIdRes, 1, "refund", id); } catch {}
    return NextResponse.json({ ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
