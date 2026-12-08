// Pipeline REAL de geração: roteiro → voz `say` + ffmpeg (lib/render.ts) → /public/videos.
import { mkdirSync, copyFileSync } from "node:fs";
import path from "node:path";
import { pool, query } from "./db";
import { renderVideo } from "./render";

const OUT_DIR = path.join(process.cwd(), "public", "videos");
const STEP_DELAY_MS = 800; // progresso visível via SSE enquanto o render roda
const COST_BRL = 2.4;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function setProgress(videoId: string, status: string, progress: number): Promise<void> {
  await query(
    `update videos set status = $2, progress = $3, updated_at = now() where id = $1`,
    [videoId, status, progress],
  );
}

type VideoRow = {
  id: string;
  script_id: string | null;
  duration_s: number | null;
};
type ScriptRow = {
  body_text: string | null;
  cta_text: string | null;
  framework: string | null;
  actor_id: string | null;
};
type ActorRow = {
  base_image_url: string | null;
  genero: string;
};

/** Deriva segmentos de fala do body do roteiro (quebra em frases .!? e junta as curtas). */
export function toSegments(bodyText: string): string[] {
  const raw = bodyText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const merged: string[] = [];
  for (const s of raw) {
    if (merged.length > 0 && s.length < 24) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} ${s}`;
    } else {
      merged.push(s);
    }
  }
  return merged.length > 0 ? merged : [bodyText.trim()];
}

export async function runPipeline(videoId: string): Promise<void> {
  try {
    const { rows: vRows } = await query<VideoRow>(
      `select id, script_id, duration_s from videos where id = $1`,
      [videoId],
    );
    const v = vRows[0];
    if (!v) throw new Error(`video ${videoId} não existe`);

    await setProgress(videoId, "scripting", 10);
    await sleep(STEP_DELAY_MS);

    let script: ScriptRow = { body_text: null, cta_text: null, framework: null, actor_id: null };
    if (v.script_id) {
      const { rows } = await query<ScriptRow>(
        `select body_text, cta_text, framework, actor_id from scripts where id = $1`,
        [v.script_id],
      );
      script = rows[0] ?? script;
    }

    const body = script.body_text ?? "Gere hoje mesmo e comprove você mesmo.";
    const segments = toSegments(body);

    const { rows: aRows } = await query<ActorRow>(
      `select base_image_url, genero from actors where id = $1`,
      [script.actor_id ?? ""],
    );
    const actor = aRows[0];
    if (!actor?.base_image_url) throw new Error("Ator sem imagem");

    await setProgress(videoId, "tts", 35);
    await sleep(STEP_DELAY_MS);
    await setProgress(videoId, "composing", 60);

    const result = await renderVideo({
      segments,
      actor: {
        imgUrl: actor.base_image_url,
        genero: actor.genero === "M" ? "M" : "F",
      },
      template: { id: script.framework ?? "demo", duracao_s: v.duration_s ?? 20 },
      cta: script.cta_text ?? "Clica no link e garante o seu.",
      outDir: OUT_DIR,
      id: videoId,
    });

    await setProgress(videoId, "encoding", 85);
    await query(
      `update videos set duration_s = $2, cost_brl = $3, updated_at = now() where id = $1`,
      [videoId, Math.round(result.duration_s), COST_BRL],
    );
    await sleep(STEP_DELAY_MS);

    // renderVideo já grava a thumb em outDir; copia (idempotente) p/ public/videos.
    const thumbDst = path.join(OUT_DIR, `${videoId}.jpg`);
    if (result.thumb !== thumbDst) copyFileSync(result.thumb, thumbDst);

    await setProgress(videoId, "uploading", 95);
    await sleep(STEP_DELAY_MS);
    await query(
      `update videos set status = 'ready', progress = 100, output_url = $2, thumb_url = $3, updated_at = now()
       where id = $1`,
      [videoId, `/videos/${videoId}.mp4`, `/videos/${videoId}.jpg`],
    );
  } catch (e) {
    const detail = (e instanceof Error ? e.message : String(e)).slice(0, 800);
    try {
      await query(
        `update videos set status = 'failed', error_code = 'render', error_detail = $2, updated_at = now()
         where id = $1`,
        [videoId, detail],
      );
      await query(
        `insert into failures (video_id, stage, code, detail) values ($1, 'render', 'render', $2)`,
        [videoId, detail],
      );
    } catch {
      // Banco fora: nada mais a fazer; exceção não sobe.
    }
  }
}

/** Garante o diretório de saída (usado por rotas antes do demo). */
export function ensureOutDir(): void {
  mkdirSync(OUT_DIR, { recursive: true });
}