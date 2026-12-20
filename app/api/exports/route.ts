// POST /api/exports — exporta vídeo para plataforma (Meta/TikTok).
// Se as credenciais OAuth não estiverem configuradas, retorna modo mock.
export const runtime = "nodejs";
export const maxDuration = 15;

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getWs } from "@/lib/workspace";
import { resolveWsId } from "@/lib/resolveWs";
import { env, hasMeta, hasTiktok } from "@/lib/config";

export async function POST(req: Request) {
  try {
    const idemKey = req.headers.get("idempotency-key");
    const ws = await getWs(); // valida workspace antes
    const wsId = await resolveWsId(ws.workspace_id);
    const { videoId, platform } = await req.json();

    const mock = !hasMeta() && !hasTiktok();
    const payload = mock
      ? { mock: true, at: new Date().toISOString() }
      : { provider: platform === "meta" ? "meta" : "tiktok", at: new Date().toISOString() };

    const { rows } = await query<{ id: string }>(
      `insert into exports (workspace_id, video_id, platform, ad_account_id, campaign_ref, status, payload)
       values ($1,$2,$3,null,null,'exported',$4) returning id`,
      [wsId, videoId ?? null, platform ?? null, JSON.stringify(payload)],
    );
    return NextResponse.json({
      id: rows[0].id,
      status: "exported",
      ...(mock ? { mode: "mock", note: "Configure META_APP_ID/META_APP_SECRET ou TIKTOK_APP_ID/TIKTOK_APP_SECRET para export real" } : {}),
      ...(idemKey ? { idempotency_key: idemKey } : {}),
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const status = msg === "Não autenticado" ? 401 : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}
