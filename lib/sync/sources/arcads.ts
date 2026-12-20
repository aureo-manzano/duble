// Adapter do Arcads: REUTILIZA o parser RSC existente (lib/sync/rsc) e o fetch
// stealth (lib/sync/stealth); só mapeia ArcadsCategory/ArcadsTemplate → RawItem[].
import { parseTemplates } from "../rsc";
import { fetchHtml } from "../stealth";
import type { RawItem, Source } from "./types";

const CATALOG_URL = "https://app.arcads.ai/agent/try";

export const arcads: Source = {
  id: "arcads",
  name: "Arcads",
  enabled: true,
  bypass: "html",
  discover: async () => [CATALOG_URL],
  extract: async (url: string): Promise<RawItem[]> => {
    const res = await fetchHtml(url);
    if (res.body === null) throw new Error(`sem corpo em ${url} (status ${res.status})`);
    const out: RawItem[] = [];
    for (const category of parseTemplates(res.body)) {
      for (const t of category.templates) {
        out.push({
          id: t.id,
          name: t.name,
          pitch: t.pitch,
          steps: [...t.steps],
          isNew: t.isNew ?? false,
          videoUrl: t.videoUrl,
          posterUrl: t.posterUrl,
          length: t.length === undefined ? "" : String(t.length), // zod já union string|number; string é o formato esperado
          category: category.name,
        });
      }
    }
    return out;
  },
};