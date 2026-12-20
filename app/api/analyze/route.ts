import { NextRequest, NextResponse } from "next/server";
import { chat } from "@/lib/ollama";
import { SYSTEM_EXTRACT } from "@/lib/prompts";
import { getWs } from "@/lib/workspace";

export const runtime = "nodejs";
export const maxDuration = 25;

/** POST /api/analyze {url} — extrai dados do produto do site via Ollama. */
export async function POST(req: Request) {
  try {
    // Idempotency-Key: aceita e ecoa; sem store de resultado (single-process local).
    const idemKey = req.headers.get("idempotency-key");
    const ws = await getWs();
    const { url } = (await req.json()) as { url?: string };
    const target = (url ?? "").trim();
    if (!target) return NextResponse.json({ error: "url obrigatória" }, { status: 400 });

    const res = await chat(
      SYSTEM_EXTRACT,
      `Analise este produto/serviço e devolva o JSON.\n\nURL: ${target}\n\nDescrição fornecida pelo usuário (use como contexto principal): ${target}`,
      { json: true, numPredict: 700 },
    );

    let parsed: {
      name?: string;
      niche?: string;
      price_brl?: number | null;
      benefits?: string[];
      objections?: string[];
      proof_points?: string[];
      tone?: string;
    };
    try {
      parsed = JSON.parse(res.content);
    } catch {
      parsed = { name: "", benefits: [] };
    }

    const benefits = Array.isArray(parsed.benefits) ? parsed.benefits : [];
    const out =
      benefits.length >= 2
        ? {
            name: parsed.name ?? "",
            niche: parsed.niche ?? "outro",
            price_brl: parsed.price_brl ?? null,
            benefits,
            objections: Array.isArray(parsed.objections) ? parsed.objections : [],
            proof_points: Array.isArray(parsed.proof_points) ? parsed.proof_points : [],
            tone: parsed.tone ?? "direto",
          }
        : { name: "", niche: "outro", price_brl: null, benefits: [], objections: [], proof_points: [], tone: "direto" };

    return NextResponse.json({ ...out, ws: ws.workspace_id, ...(idemKey ? { idempotency_key: idemKey } : {}) });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const status = msg === "Não autenticado" ? 401 : 502;
    return NextResponse.json({ error: msg }, { status });
  }
}