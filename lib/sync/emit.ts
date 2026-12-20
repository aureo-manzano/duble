// Emite os artefatos do sync: catálogo JSON (forma de .refs/api/catalog.json) e lib/templates-data.ts.
// Não importa normalize.ts (criado em paralelo): EmitTemplate é estruturalmente igual a NormalizedTemplate.
import { mkdir, copyFile, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { ArcadsCategory, ArcadsTemplate } from "./schema";

export type EmitTemplate = {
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
};

type EmitTemplateEntry = {
  slug: string;
  name: string;
  pitch: string;
  beats: string[];
  isNew: boolean;
  dur: number;
  poster: string;
  video: string;
};

function parseDur(length: ArcadsTemplate["length"]): number {
  if (typeof length === "number") return Math.round(length) > 0 ? Math.round(length) : 0;
  if (typeof length !== "string") return 0;
  const m = /^(\d+):(\d{1,2})$/.exec(length.trim());
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  const n = Number(length);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
}

// Mesmo formato do catálogo atual (.refs/api/catalog.json): { categories: [{ slug, name, templates }] }.
// Template upstream (name/pitch/steps/length/isNew) + nome/beats do normalizado quando existir;
// poster/video reescritos para /videos/<uuid>.<ext> a partir da URL upstream.
export function buildCatalog(categories: ArcadsCategory[], templates: EmitTemplate[]): unknown {
  const bySlug = new Map<string, EmitTemplate>();
  for (const t of templates) bySlug.set(t.slug, t);
  return {
    categories: categories.map((cat) => ({
      slug: cat.id,
      name: cat.name,
      templates: cat.templates.map<EmitTemplateEntry>((tpl) => {
        const norm = bySlug.get(tpl.id);
        const uuid = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.exec(tpl.videoUrl)
          ?? /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.exec(tpl.posterUrl);
        const ext = (url: string, fallback: string) => {
          const m = /\.(jpg|jpeg|png|webp|mp4|webm|mov)(?:[?#]|$)/i.exec(url);
          return m ? m[1].toLowerCase() : fallback;
        };
        return {
          slug: tpl.id,
          name: norm?.nome ?? tpl.name,
          pitch: tpl.pitch,
          beats: norm?.beats ?? tpl.steps,
          isNew: tpl.isNew ?? false,
          dur: parseDur(tpl.length),
          poster: norm?.poster || (uuid ? `/videos/${uuid[0]}.${ext(tpl.posterUrl, "jpg")}` : tpl.posterUrl),
          video: norm?.video || (uuid ? `/videos/${uuid[0]}.${ext(tpl.videoUrl, "mp4")}` : tpl.videoUrl),
        };
      }),
    })),
  };
}

// Gera o conteúdo completo de lib/templates-data.ts. Os arquivos consumidores importam
// CATEGORIAS e templatesPorCategoria deste módulo, então eles também são emitidos.
export function renderTemplatesData(templates: EmitTemplate[]): string {
  const categorias: string[] = [];
  for (const t of templates) if (!categorias.includes(t.categoria)) categorias.push(t.categoria);
  const items = templates.map((t) => {
    const obj: Record<string, unknown> = {
      slug: t.slug,
      nome: t.nome,
      categoria: t.categoria,
      quandoUsar: t.quandoUsar,
      beats: t.beats,
    };
    if (t.novo) obj.novo = true;
    obj.dur = t.dur;
    obj.poster = t.poster;
    obj.video = t.video;
    return `  {\n${Object.entries(obj)
      .map(([k, v]) => `    ${k}: ${JSON.stringify(v)},`)
      .join("\n")}\n  },`;
  });
  return `// GERADO por scripts/sync-arcads.ts — não editar à mão.
import type { Template } from "./types";

export const TEMPLATES: Template[] = [
${items.join("\n")}
];

export const CATEGORIAS = [
${categorias.map((c) => `  ${JSON.stringify(c)},`).join("\n")}
] as const;

export function templatesPorCategoria(cat: string): Template[] {
  return TEMPLATES.filter((t) => t.categoria === cat);
}
`;
}

async function writeAtomic(path: string, content: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  const tmp = `${path}.tmp`;
  await writeFile(tmp, content, "utf8");
  await rename(tmp, path);
}

export async function writeEmit(
  categories: ArcadsCategory[],
  templates: EmitTemplate[],
  opts?: { catalogPath?: string; templatesPath?: string; backup?: boolean },
): Promise<{ catalogPath: string; templatesPath: string; backupPath: string | null; count: number }> {
  const catalogPath = opts?.catalogPath ?? join(process.cwd(), ".refs", "api", "catalog.json");
  const templatesPath = opts?.templatesPath ?? join(process.cwd(), "lib", "templates-data.ts");

  let backupPath: string | null = null;
  if (opts?.backup !== false) {
    try {
      await readFile(catalogPath);
      const today = new Date().toISOString().slice(0, 10).replaceAll("-", "");
      backupPath = join(dirname(catalogPath), `catalogo.${today}.json`);
      await copyFile(catalogPath, backupPath);
    } catch {
      // catálogo anterior não existe (primeira execução): sem backup.
    }
  }

  await writeAtomic(catalogPath, `${JSON.stringify(buildCatalog(categories, templates), null, 1)}\n`);
  await writeAtomic(templatesPath, renderTemplatesData(templates));
  return { catalogPath, templatesPath, backupPath, count: templates.length };
}