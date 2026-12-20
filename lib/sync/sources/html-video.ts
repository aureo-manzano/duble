// Adapter genérico: extrai templates de páginas que expõem mp4/jpg em HTML.
// Heurística: encontra URLs .mp4, deriva poster .jpg/.png vizinho ou mesmo uuid,
// e usa o texto ao redor/alt/title quando disponível; fallback nome = slug.
import { fetchHtml } from "../stealth";
import type { RawItem, Source } from "./types";

const MP4_RE = /https?:\/\/[^"'\s)]+\.mp4[^"'\s)]*/gi;
const IMG_RE = /https?:\/\/[^"'\s)]+\.(?:jpg|jpeg|png|webp)[^"'\s)]*/gi;
const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

function uniq<T>(arr: T[]): T[] { return [...new Set(arr)]; }
function cleanUrl(u: string): string { return u.replace(/&amp;/g, "&").replace(/\\u002F/g, "/").replace(/\\/g, ""); }

function nameFromUrl(u: string): string {
  try {
    const p = new URL(u);
    const base = (p.pathname.split("/").pop() || "template").replace(/\.[a-z0-9]+$/i, "");
    const slug = base.replace(/[-_]+/g, " ").replace(/\b\w/g, (m) => m.toUpperCase()).trim();
    return slug || "Template";
  } catch { return "Template"; }
}

export function makeHtmlVideoSource(opts: { id: string; name: string; urls: string[]; category?: string }): Source {
  return {
    id: opts.id,
    name: opts.name,
    enabled: true,
    bypass: "html",
    discover: async () => opts.urls,
    extract: async (url: string): Promise<RawItem[]> => {
      const res = await fetchHtml(url);
      if (res.body === null) throw new Error(`sem corpo em ${url} (status ${res.status})`);
      const html = res.body;
      const mp4s = uniq((html.match(MP4_RE) || []).map(cleanUrl));
      const imgs = uniq((html.match(IMG_RE) || []).map(cleanUrl));
      const imgByUuid = new Map<string, string>();
      for (const img of imgs) { const m = UUID_RE.exec(img); if (m && !imgByUuid.has(m[0])) imgByUuid.set(m[0], img); }
      const items: RawItem[] = [];
      const seen = new Set<string>();
      for (const videoUrl of mp4s) {
        const um = UUID_RE.exec(videoUrl);
        const id = um ? um[0] : Buffer.from(videoUrl).toString("base64url").slice(0, 24);
        if (seen.has(id)) continue;
        seen.add(id);
        const posterUrl = (um && imgByUuid.get(um[0])) || imgs[items.length] || "";
        const name = nameFromUrl(videoUrl);
        items.push({
          id,
          name,
          pitch: `${name} — template ${opts.name}.`,
          steps: ["Hook", "Prova/benefício", "CTA"],
          isNew: false,
          videoUrl,
          posterUrl,
          length: "0:15",
          category: opts.category ?? "UGC",
        });
      }
      // cap para não explodir catálogo com lixo
      return items.slice(0, 120);
    },
  };
}
