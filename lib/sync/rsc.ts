// Extrai initialCategories do flight RSC embutido no HTML de app.arcads.ai/agent/try.
import { CategoriesSchema, type ArcadsCategory } from "./schema";

export function extractFlight(html: string): string {
  const re = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/gs;
  let out = "";
  for (const m of html.matchAll(re)) out += JSON.parse(m[1]) as string;
  return out;
}

export function extractInitialCategories(html: string): unknown {
  const flight = extractFlight(html);
  const key = flight.indexOf('"initialCategories":');
  if (key === -1) throw new Error("initialCategories não encontrado no HTML");
  const start = flight.indexOf("[", key);
  if (start === -1) throw new Error("initialCategories não encontrado no HTML");

  let depth = 0;
  let inString = false;
  for (let i = start; i < flight.length; i++) {
    const ch = flight[i];
    if (inString) {
      if (ch === "\\") i++;
      else if (ch === '"') inString = false;
    } else if (ch === '"') {
      inString = true;
    } else if (ch === "[") {
      depth++;
    } else if (ch === "]") {
      depth--;
      if (depth === 0) return JSON.parse(flight.slice(start, i + 1));
    }
  }
  throw new Error("initialCategories não encontrado no HTML");
}

export function parseTemplates(html: string): ArcadsCategory[] {
  return CategoriesSchema.parse(extractInitialCategories(html));
}