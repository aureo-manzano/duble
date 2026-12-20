#!/usr/bin/env node
/**
 * Sync multi-fonte: roda fontes habilitadas, normaliza, baixa mídia, mescla por
 * dedupe (sha256/uuid) e promove catalogo se gate passar. Commit+push opcional.
 *
 * Uso:
 *   npx tsx scripts/sync-all.ts [--dry-run] [--no-push] [--only arcads,icon]
 */
// dotenv opcional; em prod as envs vêm do ambiente
import { spawnSync } from "node:child_process";
import { randomInt } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import path from "node:path";

import { renderTemplatesData } from "../lib/sync/emit";
import { syncMedia } from "../lib/sync/media";
import { normalizeAll, type NormalizedTemplate } from "../lib/sync/normalize";
import { isCoolingDown, markCooldown, recordRun } from "../lib/sync/bypass";
import { enabledSources } from "../lib/sync/sources/registry";
import type { RawItem, Source } from "../lib/sync/sources/types";
import { TEMPLATES_PTBR } from "../lib/templates-ptbr";
import type { Template } from "../lib/types";

const CATALOG_PATH = "lib/templates-data.ts";
const OPS = "ops/sync";
const STATE_PATH = `${OPS}/state.json`;
const MEDIA_DIR = "public/videos";
const CATALOG_RE = /^catalogo\.(\d{8})\.json$/;

const args = process.argv.slice(2);
const DRY = args.includes("--dry-run");
const NO_PUSH = args.includes("--no-push");
const ONLY = (() => { const i = args.indexOf("--only"); return i >= 0 ? (args[i + 1] ?? "").split(",").map(s=>s.trim()).filter(Boolean) : null; })();

const slugFrom = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const yyyymmdd = (d: Date) => `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}${String(d.getDate()).padStart(2,"0")}`;
const nowIso = () => new Date().toISOString();
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

async function readState(): Promise<{ lastRun?: string; lastStats?: unknown }> {
  try { return JSON.parse(await readFile(STATE_PATH, "utf8")); } catch { return {}; }
}
async function writeState(s: unknown) { await mkdir(OPS, { recursive: true }); await writeFile(STATE_PATH, JSON.stringify(s, null, 2) + "\n"); }
async function latestBaseline(): Promise<string | null> {
  try {
    const dates = (await readdir(OPS)).map((n) => n.match(CATALOG_RE)?.[1]).filter((d): d is string => Boolean(d)).sort();
    return dates.length ? path.join(OPS, `catalogo.${dates[dates.length-1]}.json`) : null;
  } catch { return null; }
}
function toTemplate(n: NormalizedTemplate): Template {
  return { slug: n.slug, nome: n.nome, categoria: n.categoria as Template["categoria"], quandoUsar: n.quandoUsar, beats: n.beats, novo: n.novo, dur: n.dur, poster: n.poster, video: n.video, ...(n.fonte ? { fonte: n.fonte } : {}) };
}

// Camada pt-BR: aplica o mapa slug→{nome,quandoUsar,beats} (lib/templates-ptbr.ts)
// sobre o catálogo normalizado, para a tradução sobreviver ao próximo sync.
function applyPtbr(items: Template[]): Template[] {
  let hits = 0;
  for (const t of items) {
    const tr = TEMPLATES_PTBR[t.slug];
    if (!tr) continue;
    hits++;
    t.nome = tr.nome;
    t.quandoUsar = tr.quandoUsar;
    t.beats = [...tr.beats];
  }
  console.log(`[sync-all] ptbr aplicados=${hits}/${items.length}`);
  return items;
}

function dedupeBySlug(items: Template[]): Template[] {
  const seen = new Set<string>();
  const out: Template[] = [];
  for (const it of items) { if (seen.has(it.slug)) continue; seen.add(it.slug); out.push(it); }
  return out;
}

async function runSource(source: Source): Promise<{ source: string; items: RawItem[]; error?: string; skipped?: string }> {
  if (await isCoolingDown(source)) return { source: source.id, items: [], skipped: "cooldown" };
  try {
    const urls = await source.discover();
    const items: RawItem[] = [];
    for (const url of urls) {
      const got = await source.extract(url);
      items.push(...got);
    }
    await recordRun(source, { count: items.length, at: nowIso() });
    return { source: source.id, items };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await markCooldown(source, 48, msg);
    return { source: source.id, items: [], error: msg };
  }
}

async function main() {
  const start = Date.now();
  await mkdir(OPS, { recursive: true });
  const sources = enabledSources().filter((s) => !ONLY || ONLY.includes(s.id));
  console.log(`[sync-all] sources=${sources.map(s=>s.id).join(",")} dry=${DRY}`);

  const all: Template[] = [];
  const sourceStats: unknown[] = [];
  for (const source of sources) {
    const r = await runSource(source);
    sourceStats.push({ source: source.id, count: r.items.length, error: r.error, skipped: r.skipped });
    if (r.items.length === 0) { console.log(`[sync-all] ${source.id}: 0 (${r.skipped ?? r.error ?? "empty"})`); continue; }
    // map RawItem -> ArcadsCategory-like shape for normalizeAll reuse
    const byCat = new Map<string, { id: string; name: string; templates: Array<{ id: string; name: string; pitch: string; steps: string[]; isNew: boolean; videoUrl: string; posterUrl: string; length?: string }> }>();
    for (const it of r.items) {
      const k = it.category || "UGC";
      const id = k.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      if (!byCat.has(k)) byCat.set(k, { id, name: k, templates: [] });
      byCat.get(k)!.templates.push({ id: it.id, name: it.name, pitch: it.pitch, steps: it.steps, isNew: it.isNew, videoUrl: it.videoUrl, posterUrl: it.posterUrl, length: it.length });
    }
    const normalized = await normalizeAll([...byCat.values()], { translate: false }, { id: source.id });
    for (const n of normalized) all.push(toTemplate(n));
    console.log(`[sync-all] ${source.id}: ${r.items.length} raw -> ${normalized.length} normalized`);
  }

  const merged = dedupeBySlug(applyPtbr(all));
  console.log(`[sync-all] merged=${merged.length}`);

  // gate: nunca menos que 90% do baseline
  const baselinePath = await latestBaseline();
  let baselineCount = 0;
  if (baselinePath) { try { baselineCount = (JSON.parse(await readFile(baselinePath, "utf8")) as unknown[]).length; } catch { /* */ } }
  const gateOk = baselineCount === 0 ? merged.length > 0 : merged.length >= Math.floor(baselineCount * 0.9);
  console.log(`[sync-all] baseline=${baselineCount} gateOk=${gateOk}`);

  const report = { runAt: nowIso(), dryRun: DRY, sources: sourceStats, merged: merged.length, baseline: baselineCount, gateOk, durationMs: Date.now() - start };
  await mkdir(OPS, { recursive: true });
  await writeFile(path.join(OPS, "report-last.json"), JSON.stringify(report, null, 2) + "\n");

  if (!gateOk) { console.error("[sync-all] GATE FAIL: não promove"); process.exit(2); }
  if (merged.length === 0) { console.log("[sync-all] nada para promover"); process.exit(0); }

  if (!DRY) {
    // baixa mídia remota (cache por nome de arquivo = último segmento/uuid da URL)
    let downloaded = 0, cached = 0, failed = 0;
    await mkdir(MEDIA_DIR, { recursive: true });
    const urlOf = (u: string) => { try { return new URL(u); } catch { return null; } };
    const nameFor = (u: string) => {
      const p = urlOf(u); if (!p) return null;
      const base = path.basename(p.pathname);
      return base && base.includes(".") ? base : null;
    };
    const tasks: Array<{url:string; file:string}> = [];
    for (const t of merged) {
      for (const u of [t.poster, t.video]) {
        if (!u.startsWith("http")) continue;
        const name = nameFor(u); if (!name) continue;
        tasks.push({ url: u, file: path.join(MEDIA_DIR, name) });
      }
    }
    // dedupe by file
    const seen = new Set<string>();
    const uniq = tasks.filter(t => { if (seen.has(t.file)) return false; seen.add(t.file); return true; });
    for (const t of uniq) {
      try { await readFile(t.file); cached++; continue; } catch { /* missing */ }
      try {
        const res = await fetch(t.url, { headers: { "user-agent": "Mozilla/5.0" } });
        if (!res.ok) { failed++; continue; }
        const buf = Buffer.from(await res.arrayBuffer());
        await writeFile(t.file, buf);
        downloaded++;
      } catch { failed++; }
    }
    console.log(`[sync-all] media downloaded=${downloaded} cached=${cached} failed=${failed}`);
    // reescreve poster/video para /videos/<basename> quando baixado
    const localize = (u: string) => { const n = nameFor(u); return n ? `/videos/${n}` : u; };
    for (const t of merged) { if (t.poster.startsWith("http")) t.poster = localize(t.poster); if (t.video.startsWith("http")) t.video = localize(t.video); }
    const ts = renderTemplatesData(merged.map((t)=>({ slug:t.slug, nome:t.nome, categoria:t.categoria, quandoUsar:t.quandoUsar, beats:t.beats, novo:t.novo??false, dur:t.dur, poster:t.poster, video:t.video, traduzido:true })));
    await mkdir(path.dirname(CATALOG_PATH), { recursive: true });
    await writeFile(CATALOG_PATH, ts);
    const snap = path.join(OPS, `catalogo.${yyyymmdd(new Date())}.json`);
    await writeFile(snap, JSON.stringify(merged, null, 2) + "\n");
    await writeState({ lastRun: nowIso(), lastStats: report });
    console.log(`[sync-all] promoted ${merged.length} -> ${CATALOG_PATH}`);

    if (!NO_PUSH) {
      const status = spawnSync("git", ["status", "--porcelain", "--", CATALOG_PATH, "public/videos", OPS], { encoding: "utf8" });
      if ((status.stdout || "").trim()) {
        spawnSync("git", ["add", CATALOG_PATH, "public/videos", OPS], { stdio: "inherit" });
        const msg = `chore(sync): atualiza catálogo (${merged.length} templates, ${sources.length} fontes)`;
        const c = spawnSync("git", ["commit", "-m", msg], { stdio: "inherit" });
        if (c.status === 0) spawnSync("git", ["push", "origin", "main"], { stdio: "inherit" });
      } else {
        console.log("[sync-all] sem mudanças para commit");
      }
    }
  } else {
    console.log("[sync-all] dry-run: não promoveu");
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
