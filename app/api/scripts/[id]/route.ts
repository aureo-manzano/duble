// GET /api/scripts/:id — status e conteúdo do roteiro.
export const runtime = "nodejs";
export const maxDuration = 15;

import { cookies } from "next/headers";
import { verifyWs, WS_COOKIE } from "@/lib/auth-sign";
import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { resolveWsId } from "@/lib/resolveWs";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const jar = await cookies();
    const ws = verifyWs(jar.get(WS_COOKIE)?.value) || "ws_demo";
    const wsId = await resolveWsId(ws);
    // Roteiro não tem coluna status; o status real vem do vídeo gerado a partir dele.
    const { rows } = await query<{
      id: string; hook_text: string | null; body_text: string | null;
      cta_text: string | null; framework: string | null; hook_score: number | null;
      actor_id: string | null; created_at: Date | null; status: string | null;
    }>(`select s.id, s.hook_text, s.body_text, s.cta_text, s.framework, s.hook_score, s.actor_id, s.created_at,
              (select status from videos where script_id = s.id order by created_at desc limit 1) as status
        from scripts s where s.id = $1 and s.workspace_id = $2`, [id, wsId]);
    if (rows.length === 0) return NextResponse.json({ error: "não encontrado" }, { status: 404 });
    const { status, ...script } = rows[0];
    return NextResponse.json({ id: script.id, status: status ?? "sem_video", hook_text: script.hook_text, body_text: script.body_text, cta_text: script.cta_text, framework: script.framework, hook_score: script.hook_score, actor_id: script.actor_id, created_at: script.created_at });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
