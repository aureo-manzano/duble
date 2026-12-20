#!/usr/bin/env tsx
/**
 * Verifica a mídia dos templates: todo caminho /videos/... citado em
 * lib/templates-data.ts deve existir em public/, e nenhum poster pode ser
 * compartilhado por mais de 50% dos cards.
 *
 * Uso: npx tsx scripts/verify-templates-media.ts
 * Exit 0 ok; exit 1 se algum caminho faltar ou o poster se repetir demais.
 */
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

const CATALOG = "lib/templates-data.ts";
const PUBLIC = "public";

const src = readFileSync(CATALOG, "utf8");
const paths = [...src.matchAll(/"\/videos\/[^"]+"/g)].map((m) => m[0].slice(1, -1));
const unique = [...new Set(paths)];

let fail = false;

const missing = unique.filter((p) => !existsSync(path.join(PUBLIC, p)));
if (missing.length) {
  console.error(`[verify-media] FALTAM ${missing.length} arquivos em public/:`);
  for (const m of missing) console.error(`  ${m}`);
  fail = true;
}

const posters = [...src.matchAll(/poster:\s*"(\/videos\/[^"]+)"/g)].map((m) => m[1]);
const total = posters.length;
if (total === 0) {
  console.error("[verify-media] nenhum poster encontrado no catálogo");
  fail = true;
} else {
  const counts = new Map<string, number>();
  for (const p of posters) counts.set(p, (counts.get(p) ?? 0) + 1);
  const worst = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  const share = worst[1] / total;
  if (share > 0.5) {
    console.error(`[verify-media] poster duplicado demais: ${worst[0]} em ${worst[1]}/${total} cards (${(share * 100).toFixed(1)}% > 50%)`);
    fail = true;
  } else {
    console.log(`[verify-media] ok: ${total} posters, maior repetição ${worst[1]}/${total} (${(share * 100).toFixed(1)}%)`);
  }
}

console.log(`[verify-media] ${paths.length} referências /videos/, ${unique.length} caminhos únicos, ${missing.length} faltando`);
process.exit(fail ? 1 : 0);