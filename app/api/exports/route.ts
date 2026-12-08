// POST /api/exports — exporta vídeo para plataforma (mock).
export const runtime = "nodejs";
export const maxDuration = 15;

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getWs } from "@/lib/workspace";
import { resolveWsId } from "@/lib/resolveWs";

export async function POST(req: Request) {
  try {
    const ws = await getWs(); // valida workspace antes
    const wsId = await resolveWsId(ws.workspace_id);
    const { videoId, platform } = await req.json();
    const { rows } = await query<{ id: string }>(
      `insert into exports (workspace_id, video_id, platform, ad_account_id, campaign_ref, status, payload)
       values ($1,$2,$3,null,null,'exported',$4) returning id`,
      [wsId, videoId ?? null, platform ?? null, JSON.stringify({ mock: true, at: new Date().toISOString() })],
    );
    return NextResponse.json({ id: rows[0].id, status: "exported" });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}