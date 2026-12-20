// GET /api/videos/[id] — status + URL do vídeo.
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
    const { rows } = await query<{
      id: string; status: string; progress: number; output_url: string | null;
      thumb_url: string | null; error_code: string | null; error_detail: string | null;
      aspect: string; duration_s: number | null; cost_brl: number | null; created_at: Date | null;
    }>(`select id,status,progress,output_url,thumb_url,error_code,error_detail,aspect,duration_s,cost_brl,created_at from videos where id = $1 and workspace_id = $2`, [id, wsId]);
    if (rows.length === 0) return NextResponse.json({ error: "não encontrado" }, { status: 404 });
    return NextResponse.json({ video: rows[0] });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
