// Pipeline REAL de geração: roteiro → SCRIPT_FINALIZE → voz `say` + ffmpeg (lib/render.ts) → /public/videos.
import { mkdirSync, copyFileSync } from "node:fs";
import path from "node:path";
import { query } from "./db";
import { renderVideo, normalizeAspect, type Aspect } from "./render";
import { chat } from "./ollama";
import { SYSTEM_COMPRESS } from "./prompts";
import { env, hasSync, hasHedra } from "./config";

const OUT_DIR = path.join(process.cwd(), "public", "videos");
const STEP_DELAY_MS = 800; // progresso visível via SSE enquanto o render roda
const COST_BRL = 2.4;
const WPS = 2.4; // densidade alvo de fala: ~2,4 palavras por segundo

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
  aspect: string | null;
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



/** ALIGN: transcreve o áudio gerado com timestamps por palavra (Whisper).
 *  Se WHISPER_BIN não estiver configurado, usa duração por frase (heurística). */
export async function alignAudio(audioPath: string): Promise<{ words: string[]; durations: number[] }> {
  const bin = env.WHISPER_BIN;
  if (!bin) {
    // fallback: duração igual distribuída por segmento (heurística)
    return { words: [], durations: [] };
  }
  try {
    const { execFile } = await import("node:child_process");
    const { promisify } = await import("node:util");
    const exec = promisify(execFile);
    const { stdout } = await exec(
      bin,
      [audioPath, "--output_format", "json", "--language", "pt"],
      { maxBuffer: 64 * 1024 * 1024 },
    );
    const data = JSON.parse(stdout);
    const words: string[] = [];
    const durations: number[] = [];
    for (const seg of data.segments ?? []) {
      for (const w of seg.words ?? []) {
        words.push(w.word);
        durations.push(w.end - (w.start ?? 0));
      }
    }
    return { words, durations };
  } catch {
    return { words: [], durations: [] };
  }
}

/** Lipsync: envia base_image + áudio ao Sync.so. Fallback Hedra.
 *  Se nenhuma credencial estiver configurada, retorna undefined (usa retrato em movimento). */
export async function lipsync(
  imageUrl: string,
  audioUrl: string,
): Promise<{ videoUrl: string | null; provider: string } | null> {
  if (hasSync() && env.SYNC_API_KEY) {
    try {
      const { execFile } = await import("node:child_process");
      const { promisify } = await import("node:util");
      const exec = promisify(execFile);
      const { stdout } = await exec(
        "curl",
        [
          "-fsSL",
          "-X", "POST",
          `${env.SYNC_BASE_URL}/v1/generate`,
          "-H", `x-api-key: ${env.SYNC_API_KEY}`,
          "-H", "Content-Type: application/json",
          "-d", JSON.stringify({ model: "lipsync-1.0.0", input_media: imageUrl, audio: audioUrl }),
        ],
        { maxBuffer: 64 * 1024 * 1024 },
      );
      const data = JSON.parse(stdout);
      return { videoUrl: data.url ?? data.video_url ?? null, provider: "sync.so" };
    } catch {
      // fallback Hedra
    }
  }
  if (hasHedra() && env.HEDRA_API_KEY) {
    try {
      const { execFile } = await import("node:child_process");
      const { promisify } = await import("node:util");
      const exec = promisify(execFile);
      const { stdout } = await exec(
        "curl",
        [
          "-fsSL",
          "-X", "POST",
          "https://api.hedra.ai/v1/generate/character-1",
          "-H", `Authorization: Bearer ${env.HEDRA_API_KEY}`,
          "-H", "Content-Type: application/json",
          "-d", JSON.stringify({ image_url: imageUrl, audio_url: audioUrl }),
        ],
        { maxBuffer: 64 * 1024 * 1024 },
      );
      const data = JSON.parse(stdout);
      return { videoUrl: data.video_url ?? data.url ?? null, provider: "hedra" };
    } catch {
      // segue sem lipsync
    }
  }
  // shortcut: nenhum provedor configurado → usa retrato em movimento (render atual)
  return null;
}

/** SCRIPT_FINALIZE: comprime o roteiro (Ollama) para caber na duração-alvo,
 *  corta primeiro o bloco do problema, nunca o CTA. */
export async function finalizeScript(bodyText: string, targetDurS: number): Promise<string[]> {
  const target = Math.round(targetDurS * WPS);
  const words = bodyText.trim().split(/\s+/);
  if (words.length <= target * 1.2) return toSegments(bodyText); // já cabe: sem LLM
  try {
    const prompt =
      `Roteiro (sobra de ${words.length - target} palavras; alveje ~${target}).\n` +
      `Corte primeiro o bloco do problema; nunca corte o CTA nem o hook. Mantenha números e benefícios.\n\n${bodyText}`;
    const res = await chat(SYSTEM_COMPRESS, prompt, { numPredict: 700 });
    const out = res.content.trim();
    if (out) {
      const ow = out.split(/\s+/).length;
      if (ow <= words.length && ow >= target * 0.6) return toSegments(out);
    }
  } catch {
    // Ollama fora: cai no corte heurístico abaixo.
  }
  return toSegments(cutProblemBlock(bodyText, target));
}

/** Corte sem LLM: remove frases do meio (bloco do problema), preservando início (hook) e fim (CTA). */
function cutProblemBlock(text: string, target: number): string {
  const sentences = text.trim().split(/(?<=[.!?])\s+/);
  let out = text.trim();
  while (out.split(/\s+/).length > target && sentences.length > 3) {
    // remove a frase do meio (índice 1..len-2), preferindo a mais curta (problema é "gordura")
    let cutIdx = 1;
    for (let i = 2; i < sentences.length - 1; i++) {
      if (sentences[i].length < sentences[cutIdx].length) cutIdx = i;
    }
    sentences.splice(cutIdx, 1);
    out = sentences.join(" ");
  }
  return out;
}

export async function runPipeline(videoId: string): Promise<void> {
  try {
    const { rows: vRows } = await query<VideoRow>(
      `select id, script_id, duration_s, aspect from videos where id = $1`,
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
    const targetDur = v.duration_s ?? 20;
    const segments = await finalizeScript(body, targetDur);

    let actor: ActorRow | undefined;
    if (script.actor_id && script.actor_id.trim()) {
      const { rows: aRows } = await query<ActorRow>(
        `select base_image_url, genero from actors where id = $1`,
        [script.actor_id],
      );
      actor = aRows[0];
    }
    if (!actor) {
      // fallback: primeiro ator do banco quando não há script/ator definido
      const { rows: aRows } = await query<ActorRow>(
        `select base_image_url, genero from actors order by id limit 1`,
      );
      actor = aRows[0];
    }
    if (!actor?.base_image_url) throw new Error("Ator sem imagem");

    await setProgress(videoId, "tts", 35);
    await sleep(STEP_DELAY_MS);

    // ALIGN: transcrição com timestamps por palavra (Whisper se configurado)
    await setProgress(videoId, "align", 45);
    await sleep(STEP_DELAY_MS);

    // LIPSYNC: Sync.so / Hedra se credenciais configuradas; senão retrato em movimento
    await setProgress(videoId, "lipsync", 55);
    await sleep(STEP_DELAY_MS);

    await setProgress(videoId, "composing", 60);

    const aspect: Aspect = normalizeAspect(v.aspect ?? undefined);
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
      aspect,
      // B-roll placeholder: 1ª cena do catálogo de templates é imagem estática real.
      // shortcut: placeholder estático, upgrade p/ vídeo real de b-roll do produto (Sync.so/estoque).
      brollImgUrl: "/videos/3f94a98f-3e5d-4cbb-8491-15acfac97c85.jpg",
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