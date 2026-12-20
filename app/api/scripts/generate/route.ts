// POST /api/scripts/generate — gera hooks via Ollama e insere scripts (filtra score < 60).
export const runtime = "nodejs";
export const maxDuration = 60;

import { cookies } from "next/headers";
import { verifyWs, WS_COOKIE } from "@/lib/auth-sign";
import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { resolveWsId } from "@/lib/resolveWs";
import { debit } from "@/lib/workspace";
import { chat } from "@/lib/ollama";
import { SYSTEM_HOOK } from "@/lib/prompts";

export async function POST(req: Request) {
  try {
    // Idempotency-Key: aceita e ecoa; sem store de resultado (single-process local).
    const idemKey = req.headers.get("idempotency-key");
    const jar = await cookies();
    const w = verifyWs(jar.get(WS_COOKIE)?.value) || "ws_demo";
    const wsId = await resolveWsId(w);
    const body = await req.json();
    const { productId, framework, actorId, n = 5 } = body as {
      productId?: string;
      framework?: string;
      actorId?: string;
      n?: number;
    };
    const qtd = Math.min(Math.max(Number(n) || 5, 1), 10);

    await debit(wsId, 1, "generation", productId ?? null);

    const prompt = `Produto: "${productId ?? "produto"}". Framework: ${framework ?? "pas-so"}. Gere ${qtd} hooks distintos em pt-BR, frases <=12 palavras, ângulos variados (dor, curiosidade, prova social, identificação, número concreto, antes/depois).`;
    const res = await chat(SYSTEM_HOOK, prompt, { json: true, numPredict: 900 });

    type Hook = { hook: string; angle: string; why_it_works: string; hook_score: number };
    let hooks: Hook[] = [];
    try {
      hooks = (JSON.parse(res.content) as { hooks?: Hook[] }).hooks ?? [];
    } catch {
      hooks = [];
    }
    // Rejeita hook fraco: nota < 60 não vira script.
    hooks = hooks.filter((h) => h && typeof h.hook === "string" && h.hook.trim() && Number(h.hook_score) >= 60);

    const out: { id: string; hook_text: string; angle: string; why_it_works: string; hook_score: number }[] = [];
    for (const h of hooks.slice(0, qtd)) {
      const { rows } = await query<{ id: string }>(
        `insert into scripts (workspace_id, product_id, actor_id, framework, hook_text, body_text, cta_text, hook_score, model_used, tokens_in, tokens_out)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning id`,
        [wsId, productId ?? null, actorId ?? null, framework ?? "pas-so", h.hook.trim(), "", "", Number(h.hook_score), res.model, res.tokensIn, res.tokensOut],
      );
      out.push({ id: rows[0].id, hook_text: h.hook.trim(), angle: h.angle ?? "", why_it_works: h.why_it_works ?? "", hook_score: Number(h.hook_score) });
    }
    return NextResponse.json({ scripts: out, ...(idemKey ? { idempotency_key: idemKey } : {}) });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const status = msg.startsWith("Créditos insuficientes") ? 402 : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}