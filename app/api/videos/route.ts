// POST /api/videos — cria vídeo(s), debita crédito e dispara pipeline (sem aguardar).
// GET /api/videos — lista vídeos do workspace.
export const runtime = "nodejs";
export const maxDuration = 60;

import { cookies } from "next/headers";
import { verifyWs, WS_COOKIE } from "@/lib/auth-sign";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { query } from "@/lib/db";
import { resolveWsId } from "@/lib/resolveWs";
import { debit } from "@/lib/workspace";
import { runPipeline } from "@/lib/pipeline";
import { chat } from "@/lib/ollama";
import { SYSTEM_SCRIPT } from "@/lib/prompts";

async function wsCookie(): Promise<string> {
  const jar = await cookies();
  return verifyWs(jar.get(WS_COOKIE)?.value) || "ws_demo";
}

export async function GET() {
  try {
    const ws = await wsCookie();
    const wsId = await resolveWsId(ws);
    const { rows } = await query<{
      id: string; status: string; progress: number; output_url: string | null;
      thumb_url: string | null; error_code: string | null; aspect: string;
      duration_s: number | null; cost_brl: number | null; created_at: Date | null;
    }>(`select id,status,progress,output_url,thumb_url,error_code,aspect,duration_s,cost_brl,created_at from videos where workspace_id = $1 order by created_at desc limit 50`, [wsId]);
    return NextResponse.json({ videos: rows });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    // Idempotency-Key: aceita e ecoa; sem store de resultado (single-process local).
    const idemKey = req.headers.get("idempotency-key");
    const ws = await wsCookie();
    const wsId = await resolveWsId(ws);
    const body = await req.json();
    const { template, actorId, produto, hook, roteiro, formatos = ["9x16"], duracao = 20 } = body as {
      template?: string;
      actorId?: string;
      produto?: { nome?: string; beneficios?: string[]; preco?: number };
      hook?: string;
      roteiro?: string;
      formatos?: string[];
      duracao?: number;
    };

    const ids: string[] = [];
    for (const fmt of formatos) {
      let bodyText = roteiro || "";
      if (!bodyText) {
        const prompt = `Produto: ${produto?.nome ?? "produto"}. Benefícios: ${(produto?.beneficios ?? []).join(", ")}. Hook: ${hook ?? ""}. Duração alvo: ${duracao}s. Escreva só o texto do roteiro em pt-BR, informalmente, ~${Math.round(duracao * 2.4)} palavras, com CTA no final.`;
        const res = await chat(SYSTEM_SCRIPT, prompt, { numPredict: 700 });
        bodyText = res.content || `${hook ?? produto?.nome ?? ""}. Clica no link e garante o seu.`;
      }
      const { rows: ins } = await query<{ id: string }>(
        `insert into scripts (workspace_id, product_id, actor_id, framework, hook_text, body_text, cta_text, hook_score, model_used, tokens_in, tokens_out)
         values ($1, null, $2, $3, $4, $5, $6, 7, 'ollama/qwen4-livre', 0, 0)
         returning id`,
        [wsId, actorId ?? null, template ?? "demo", hook ?? produto?.nome ?? "", bodyText, "Clica no link e garante o seu."],
      );
      const scriptId = ins[0].id;
      await debit(wsId, 1, "generation", scriptId);
      const videoId = randomUUID();
      await query(
        `insert into videos (id, workspace_id, script_id, status, progress, aspect, duration_s)
         values ($1, $2, $3, 'queued', 0, $4, $5)`,
        [videoId, wsId, scriptId, fmt, duracao],
      );
      // PIPELINE_MODE=worker (produção): não roda o pipeline aqui (sem say/ffmpeg/Ollama na Vercel);
      // o vídeo fica 'queued' e o worker do Mac (scripts/worker.ts) pega.
      if (process.env.PIPELINE_MODE !== "worker") runPipeline(videoId).catch(() => {});
      ids.push(videoId);
    }
    return NextResponse.json({ ids, ...(idemKey ? { idempotency_key: idemKey } : {}) });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
