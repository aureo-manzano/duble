// S8: gate standalone de paridade catálogo (catalog.json) vs lib/templates-data.ts — SOMENTE LEITURA.
// Falha se: total diverge, slugs divergem, queda > 5% vs baseline, template inválido, mídia ausente em public/, ou tsc falha.
import { execFile } from "node:child_process";
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { promisify } from "node:util";
import { TEMPLATES } from "../lib/templates-data";

const execFileAsync = promisify(execFile);
const CWD = process.cwd();
const REFS_API = path.join(CWD, ".refs", "api");

type CatalogTemplate = { slug?: string };
type Catalog = { categories: { templates: CatalogTemplate[] }[] };

const failures: string[] = [];
const missing: string[] = [];

async function main(): Promise<void> {
  // Baseline: catalogo.<AAAAMMDD>.json mais recente > catalog.json.bak > TEMPLATES.length.
  let baseline: number | null = null;
  let baselineSource = "TEMPLATES.length";
  let dated: string | null = null;
  try {
    const files = (await readdir(REFS_API)).filter((f) => /^catalogo\.\d{8}\.json$/.test(f));
    if (files.length > 0) {
      dated = files.sort().at(-1) as string;
      const snap = JSON.parse(await readFile(path.join(REFS_API, dated), "utf8")) as Catalog;
      baseline = snap.categories.reduce((n, c) => n + c.templates.length, 0);
      baselineSource = dated;
    }
  } catch (err) {
    failures.push(`baseline ${dated ?? "catalogo.<AAAAMMDD>.json"} ilegível: ${err instanceof Error ? err.message : String(err)}`);
  }
  if (baseline === null) {
    try {
      const bak = JSON.parse(await readFile(path.join(REFS_API, "catalog.json.bak"), "utf8")) as Catalog;
      baseline = bak.categories.reduce((n, c) => n + c.templates.length, 0);
      baselineSource = "catalog.json.bak";
    } catch {
      baseline = TEMPLATES.length;
      baselineSource = "TEMPLATES.length";
    }
  }

  // (a)(b)(d) catalog.json vs TEMPLATES
  const catalog = JSON.parse(await readFile(path.join(REFS_API, "catalog.json"), "utf8")) as Catalog;
  const catalogSlugs = catalog.categories.flatMap((c) => c.templates.map((t) => t.slug ?? ""));
  if (catalogSlugs.length !== TEMPLATES.length) {
    failures.push(`total: catalog tem ${catalogSlugs.length}, templates-data tem ${TEMPLATES.length}`);
  }
  const setCatalog = new Set(catalogSlugs);
  const setTemplates = new Set(TEMPLATES.map((t) => t.slug));
  const onlyCatalog = catalogSlugs.filter((s) => !setTemplates.has(s));
  const onlyTemplates = TEMPLATES.map((t) => t.slug).filter((s) => !setCatalog.has(s));
  if (onlyCatalog.length > 0 || onlyTemplates.length > 0) {
    failures.push(
      `slugs divergem: só no catalog=[${onlyCatalog.slice(0, 10).join(", ")}], só em templates-data=[${onlyTemplates.slice(0, 10).join(", ")}]`,
    );
  }
  if (TEMPLATES.length < 0.95 * baseline) {
    failures.push(`templates-data ${TEMPLATES.length} < 95% do baseline ${baseline} (${baselineSource})`);
  }
  for (const t of TEMPLATES) {
    if (!t.slug || !t.nome || !t.quandoUsar || t.beats.length < 1) {
      failures.push(`template inválido: slug=${t.slug || "(vazio)"} nome="${t.nome}" quandoUsar vazio=${t.quandoUsar === ""} beats=${t.beats.length}`);
    }
  }

  // (e) poster/video existentes em public/ com size > 0
  for (const t of TEMPLATES) {
    for (const rel of [t.poster, t.video]) {
      if (!rel) continue;
      try {
        const s = await stat(path.join(CWD, "public", rel));
        if (s.size <= 0) missing.push(`public${rel} tem 0 bytes`);
      } catch {
        missing.push(`public${rel} não existe (${t.slug})`);
      }
    }
  }
  if (missing.length > 0) {
    failures.push(`mídia ausente/vazia (${missing.length}): ${missing.slice(0, 20).join(", ")}`);
  }

  // (f) tsc --noEmit
  try {
    await execFileAsync("npx", ["tsc", "--noEmit"], { cwd: CWD, maxBuffer: 16 * 1024 * 1024 });
  } catch (err) {
    failures.push(`tsc --noEmit falhou: ${err instanceof Error ? err.message : String(err)}`);
  }

  const report = {
    ok: failures.length === 0,
    templates: TEMPLATES.length,
    categories: catalog.categories.length,
    baseline,
    missing,
    failures,
  };
  console.log(JSON.stringify(report));
  for (const f of failures) console.log(`FAIL: ${f}`);
  process.exit(report.ok ? 0 : 1);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});