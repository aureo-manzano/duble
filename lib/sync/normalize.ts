// Normaliza categorias Arcads (inglês) para o catálogo pt-BR: reutiliza tradução
// existente (TEMPLATES), senão traduz via Ollama, com fallback inglês.
import { chat } from "../ollama";
import { TEMPLATES } from "../templates-data";
import type { Template } from "../types";
import type { ArcadsCategory, ArcadsTemplate } from "./schema";

export type NormalizedTemplate = {
  slug: string;
  nome: string;
  categoria: string;
  quandoUsar: string;
  beats: string[];
  novo: boolean;
  dur: number;
  poster: string;
  video: string;
  traduzido: boolean;
  fonte?: string;
};

// Categorias pt-BR do union CategoriaTemplate — fallback quando não há
// template existente com o slug da categoria da fonte.
const CATEGORIA_FALLBACK: Record<string, string> = {
  UGC: "UGC",
  "Talking face": "Falando pra câmera",
  Podcast: "Podcast",
  "Street interview": "Entrevista de rua",
};

function slugFromCategoryName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

// Mapa nomeEN→categoria pt-BR: usa a categoria do primeiro template existente
// cujo slug derivado do nome da categoria estiver no catálogo.
function buildCategoryMap(categories: ArcadsCategory[], existing: Template[]): Map<string, string> {
  const slugs = new Set(existing.map((t) => t.slug));
  const map = new Map<string, string>();
  for (const category of categories) {
    const slug = slugFromCategoryName(category.name);
    const reuse = existing.find((t) => t.slug === slug);
    map.set(category.name, reuse ? reuse.categoria : (CATEGORIA_FALLBACK[category.name] ?? category.name));
  }
  return map;
}

// Mesma regex de uuid do lib/sync/media.ts (em construção por outro agente).
const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

// "0:23" → 23; aceita também número direto. 0 se inválido/ausente.
export function parseLength(length: ArcadsTemplate["length"]): number {
  if (typeof length === "number") return Math.round(length) > 0 ? Math.round(length) : 0;
  if (typeof length !== "string") return 0;
  const m = /^(\d+):(\d{1,2})$/.exec(length.trim());
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  const n = Number(length);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
}

function uuidFrom(url: string): string | null {
  const m = UUID_RE.exec(url);
  return m ? m[0] : null;
}

function assetsFrom(template: ArcadsTemplate): { poster: string; video: string } {
  const posterUuid = uuidFrom(template.posterUrl);
  const videoUuid = uuidFrom(template.videoUrl);
  const uuid = videoUuid ?? posterUuid;
  return {
    poster: posterUuid ? `/videos/${posterUuid}.jpg` : "",
    video: videoUuid ? `/videos/${videoUuid}.mp4` : "",
  };
}

const SYSTEM_PROMPT = `Você normaliza templates de vídeo UGC do catálogo Arcads para português do Brasil.
Receba name, pitch e steps (em inglês) e devolva APENAS um JSON com o formato:
{"nome": "<título curto em pt-BR>", "quandoUsar": "<1 frase em pt-BR dizendo quando usar o formato>", "beats": ["<até 3 beats curtos em pt-BR>"]}
Mantenha tom direto de briefing de vídeo; não invente informações fora do input.`;

function userPrompt(template: ArcadsTemplate): string {
  return JSON.stringify({
    name: template.name,
    pitch: template.pitch,
    steps: template.steps,
  });
}

type Translation = { nome: string; quandoUsar: string; beats: string[] };

function parseTranslation(content: string): Translation | null {
  let raw: unknown;
  try {
    raw = JSON.parse(content);
  } catch {
    return null;
  }
  if (typeof raw !== "object" || raw === null) return null;
  const obj = raw as Record<string, unknown>;
  const nome = typeof obj.nome === "string" ? obj.nome.trim() : "";
  const quandoUsar = typeof obj.quandoUsar === "string" ? obj.quandoUsar.trim() : "";
  if (!nome || !quandoUsar) return null;
  if (!Array.isArray(obj.beats)) return null;
  const beats = obj.beats.filter((b): b is string => typeof b === "string" && b.trim().length > 0).map((b) => b.trim());
  if (beats.length === 0) return null;
  return { nome, quandoUsar, beats: beats.slice(0, 3) };
}

async function translate(template: ArcadsTemplate): Promise<Translation> {
  const res = await chat(SYSTEM_PROMPT, userPrompt(template), { json: true, numPredict: 500 });
  const parsed = parseTranslation(res.content);
  if (!parsed) throw new Error("tradução inválida do Ollama");
  return parsed;
}

export async function normalizeAll(
  categories: ArcadsCategory[],
  opts?: { translate?: boolean; existing?: Template[] },
  source?: { id: string; baseUrl?: string },
): Promise<NormalizedTemplate[]> {
  const existing = opts?.existing ?? TEMPLATES;
  const bySlug = new Map<string, Template>();
  for (const t of existing) bySlug.set(t.slug, t);

  const categoryMap = buildCategoryMap(categories, existing);

  const out: NormalizedTemplate[] = [];
  for (const category of categories) {
    const categoriaPt = categoryMap.get(category.name) ?? category.name;
    for (const template of category.templates) {
      const base = {
        slug: template.id,
        categoria: categoriaPt,
        novo: !!template.isNew,
        dur: parseLength(template.length),
        ...assetsFrom(template),
        ...(source ? { fonte: source.id } : {}), // só gravado quando a fonte é informada
      };

      const reuse = bySlug.get(template.id);
      if (reuse && reuse.beats.length >= 1) {
        out.push({
          ...base,
          nome: reuse.nome,
          quandoUsar: reuse.quandoUsar,
          beats: [...reuse.beats],
          traduzido: true,
        });
        continue;
      }

      if (opts?.translate === false) {
        out.push({
          ...base,
          nome: template.name,
          quandoUsar: template.pitch,
          beats: template.steps,
          traduzido: false,
        });
        continue;
      }

      try {
        const tr = await translate(template);
        out.push({ ...base, ...tr, traduzido: true });
      } catch {
        out.push({
          ...base,
          nome: template.name,
          quandoUsar: template.pitch,
          beats: template.steps,
          traduzido: false,
        });
      }
    }
  }
  return out;
}