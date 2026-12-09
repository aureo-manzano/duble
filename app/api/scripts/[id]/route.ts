// GET /api/scripts/:id — status e conteúdo do roteiro.
export const runtime = "nodejs";
export const maxDuration = 15;

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { resolveWsId } from "@/lib/resolveWs";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const jar = await cookies();
    const ws = jar.get("ws")?.value || "ws_demo";
    const wsId = await resolveWsId(ws);
    const { rows } = await query<{
      id: string; hook_text: string | null; body_text: string | null;
      cta_text: string | null; framework: string | null; hook_score: number | null;
      actor_id: string | null; status: string; created_at: Date | null;
    }>(`select id, hook_text, body_text, cta_text, framework, hook_score, actor_id, created_at from scripts where id = $1 and workspace_id = $2`, [id, wsId]);
    if (rows.length === 0) return NextResponse.json({ error: "não encontrado" }, { status: 404 });
    return NextResponse.json({ script: rows[0] });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
