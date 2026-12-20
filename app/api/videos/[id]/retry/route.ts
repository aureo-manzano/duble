// POST /api/videos/[id]/retry — reenfileira do estágio que falhou.
export const runtime = "nodejs";
export const maxDuration = 15;

import { cookies } from "next/headers";
import { verifyWs, WS_COOKIE } from "@/lib/auth-sign";
import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { resolveWsId } from "@/lib/resolveWs";
import { credit } from "@/lib/workspace";
import { runPipeline } from "@/lib/pipeline";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const jar = await cookies();
    const ws = verifyWs(jar.get(WS_COOKIE)?.value) || "ws_demo";
    const wsIdRes = await resolveWsId(ws);
    const { rows } = await query<{ status: string }>(`select status from videos where id = $1`, [id]);
    if (rows.length === 0) return NextResponse.json({ error: "não encontrado" }, { status: 404 });
    const st = rows[0].status;
    // Idempotente: retry de vídeo pronto não refilera nem estorna.
    if (st === "ready") return NextResponse.json({ ok: true, status: "ready" });
    // Falhou em composing+: render já rodou, estorna 0.5. Falhou <= tts: estorna 1.
    const refund = ["composing", "encoding", "uploading"].includes(st) ? 0.5 : 1;
    await query(`update videos set status = 'queued', progress = 0, error_code = null, error_detail = null, updated_at = now() where id = $1`, [id]);
    // Idempotente por event de estado: refund só quando ainda há crédito a devolver.
    try { await credit(wsIdRes, refund, "refund", id); } catch {}
    runPipeline(id).catch(() => {});
    return NextResponse.json({ ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
