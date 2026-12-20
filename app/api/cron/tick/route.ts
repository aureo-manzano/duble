export const runtime = "nodejs";
export const maxDuration = 60;

import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { env } from "@/lib/config";

function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return true; // sem segredo configurado, permite (ambiente dev)
  const auth = req.headers.get("authorization") || "";
  return auth === `Bearer ${secret}`;
}

// Tick idempotente: avança vídeos presos em "queued" para "failed" com motivo claro
// quando o motor de nuvem não está configurado; quando estiver, o pipeline cloud
// (tts+lipsync) assume. Mantém o sistema honesto e não deixa fila zumbi.
export async function GET(req: Request) {
  if (!authorized(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const cloudReady = Boolean(process.env.ELEVENLABS_API_KEY && (process.env.SYNC_API_KEY || process.env.HEDRA_API_KEY));
  if (cloudReady) {
    return NextResponse.json({ ok: true, mode: "cloud", message: "motor cloud configurado; pipeline assíncrono ativo" });
  }
  // Modo worker: o Mac (scripts/worker.ts) é o executor — não marcar queued como failed.
  if (process.env.PIPELINE_MODE === "worker") {
    return NextResponse.json({ ok: true, mode: "worker", message: "worker do Mac executa a fila" });
  }
  // Sem motor cloud e sem worker: marca queued antigos como failed explicando a causa (não cobra, não engana)
  const { rowCount } = await query<{ id: string }>(
    `update videos set status='failed', error_code='CLOUD_NOT_CONFIGURED',
       error_detail='Motor de vídeo na nuvem não configurado (faltam ELEVENLABS_API_KEY/SYNC_API_KEY).',
       updated_at=now()
     where status in ('queued','validating','scripting','tts','aligning','lipsync','composing','encoding','uploading')
       and created_at < now() - interval '5 minutes'
     returning id`,
  );
  return NextResponse.json({ ok: true, mode: "local-only", cloudReady, expiredQueued: rowCount ?? 0 });
}
