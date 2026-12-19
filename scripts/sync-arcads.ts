// S7: CLI de sync do catálogo arcads — parse → normalize → media → emit staging → gate → promoção.
// Uso: npx tsx scripts/sync-arcads.ts [--dry-run] [--only-html] [--reencode] [--gate] [--from-file <path>]
import { execFile } from "node:child_process";
import { appendFile, copyFile, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { writeEmit } from "../lib/sync/emit";
import { syncMedia, type MediaStats } from "../lib/sync/media";
import { normalizeAll, type NormalizedTemplate } from "../lib/sync/normalize";
import { archivePages } from "../lib/sync/pages";
import { parseTemplates } from "../lib/sync/rsc";
import { fetchHtml } from "../lib/sync/stealth";
import { TEMPLATES } from "../lib/templates-data";

const execFileAsync = promisify(execFile);

const CWD = process.cwd();
const SOURCE_URL = "https://app.arcads.ai/agent/try";
const OPS_DIR = path.join(CWD, "ops", "sync");
const STAGING_DIR = path.join(CWD, ".arcads-cache", "staging");
const PUBLIC_DIR = path.join(CWD, "public");
const LIB_TEMPLATES = path.join(CWD, "lib", "templates-data.ts");

type SyncState = { etag: string | null; lastRun: string | null; lastStats: unknown };

type Flags = {
  dryRun: boolean;
  onlyHtml: boolean;
  reencode: boolean;
  gate: boolean;
  fromFile: string | null;
};

function parseFlags(argv: string[]): Flags {
  const flags: Flags = {
    dryRun: false,
    onlyHtml: false,
    reencode: false,
    gate: false,
    fromFile: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run") flags.dryRun = true;
    else if (a === "--only-html") flags.onlyHtml = true;
    else if (a === "--reencode") flags.reencode = true;
    else if (a === "--gate") flags.gate = true; // sinônimo: o gate sempre roda na corrida real
    else if (a === "--from-file") {
      const next = argv[++i];
      if (!next) throw new Error("--from-file exige <path>");
      flags.fromFile = next;
    }
  }
  return flags;
}

async function readState(): Promise<SyncState> {
  try {
    return JSON.parse(await readFile(path.join(OPS_DIR, "state.json"), "utf8")) as SyncState;
  } catch {
    return { etag: null, lastRun: null, lastStats: null };
  }
}

// Gate (3): todo poster/video do normalizado precisa existir em public/ com size > 0.
async function mediaGateReasons(norm: NormalizedTemplate[]): Promise<string[]> {
  const reasons: string[] = [];
  for (const t of norm) {
    for (const rel of [t.poster, t.video]) {
      if (!rel) {
        reasons.push(`gate: ${t.slug} sem poster/video`);
        continue;
      }
      try {
        const s = await stat(path.join(PUBLIC_DIR, rel));
        if (s.size <= 0) reasons.push(`gate: public${rel} tem 0 bytes`);
      } catch {
        reasons.push(`gate: public${rel} não existe`);
      }
    }
  }
  return reasons;
}

async function main(): Promise<void> {
  const flags = parseFlags(process.argv.slice(2));
  const state = await readState();

  // Fonte do HTML: arquivo local (sem rede, sem etag) ou fetch com conditional GET.
  let html: string | null = null;
  let newEtag: string | null = state.etag;
  if (flags.fromFile) {
    html = await readFile(flags.fromFile, "utf8");
  } else {
    const res = await fetchHtml(SOURCE_URL, { etag: state.etag, referer: undefined, sameSite: false });
    if (res.status === 304) {
      console.log(JSON.stringify({ unchanged: true, etag: state.etag }));
      return;
    }
    if (res.status !== 200 || res.body === null) throw new Error(`fetch ${SOURCE_URL}: status ${res.status}`);
    html = res.body;
    newEtag = res.etag;
  }

  const cats = parseTemplates(html);

  if (flags.dryRun) {
    const norm = await normalizeAll(cats, { translate: false });
    const allBeats = norm.every((t) => t.beats.length >= 1);
    const durOk = norm.every((t) => t.dur > 0);
    console.log(
      JSON.stringify({
        dryRun: true,
        categories: cats.length,
        templates: norm.length,
        firstSlug: norm.length > 0 ? norm[0].slug : null,
        lastSlug: norm.length > 0 ? norm[norm.length - 1].slug : null,
        allBeats,
      }),
    );
    if (!(norm.length > 0 && allBeats && durOk)) process.exit(1);
    return;
  }

  // Corrida real.
  const norm = await normalizeAll(cats, { translate: true });

  let stats: MediaStats | null = null;
  if (!flags.onlyHtml) {
    stats = await syncMedia(cats, { reencode: flags.reencode });
    try {
      await archivePages();
    } catch (err) {
      console.error(
        `archivePages falhou (não aborta): ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  await writeEmit(cats, norm, {
    catalogPath: path.join(STAGING_DIR, "catalog.json"),
    templatesPath: path.join(STAGING_DIR, "templates-data.ts"),
    backup: false,
  });

  // Gate — sempre na corrida real; falha → exit 1 sem promover (staging fica em .arcads-cache/staging).
  const gateReasons: string[] = [];
  if (norm.length < 0.95 * TEMPLATES.length) {
    gateReasons.push(`gate: ${norm.length} templates < 95% do baseline ${TEMPLATES.length}`);
  }
  if (!norm.every((t) => t.slug.length > 0 && t.beats.length >= 1)) {
    gateReasons.push("gate: algum template com slug vazio ou beats < 1");
  }
  if (stats) {
    gateReasons.push(...(await mediaGateReasons(norm)));
    if (stats.failed.length > 0) {
      gateReasons.push(`gate: media falhou para ${stats.failed.length} slug(s)`);
    }
  }
  if (gateReasons.length > 0) {
    console.error(gateReasons.join("\n"));
    console.log(JSON.stringify({ gate: "fail", staging: STAGING_DIR, templates: norm.length }));
    process.exit(1);
  }

  // Promoção: backup do lib atual, emit real, tsc; tsc falhou → restaura tudo.
  await mkdir(STAGING_DIR, { recursive: true });
  const bak = path.join(STAGING_DIR, "templates-data.ts.bak");
  await copyFile(LIB_TEMPLATES, bak);

  const emit = await writeEmit(cats, norm, { backup: true });

  try {
    await execFileAsync("npx", ["tsc", "--noEmit"], { cwd: CWD, maxBuffer: 16 * 1024 * 1024 });
  } catch (err) {
    await copyFile(bak, emit.templatesPath);
    if (emit.backupPath) await copyFile(emit.backupPath, emit.catalogPath);
    console.error(
      `tsc --noEmit falhou, restaurado do backup: ${err instanceof Error ? err.message : String(err)}`,
    );
    process.exit(1);
  }

  const now = new Date().toISOString();
  const media = stats
    ? { downloaded: stats.downloaded, fromCache: stats.fromCache, skipped: stats.skipped, failed: stats.failed.length }
    : null;
  await mkdir(OPS_DIR, { recursive: true });
  await writeFile(
    path.join(OPS_DIR, "state.json"),
    `${JSON.stringify({ etag: newEtag, lastRun: now, lastStats: { templates: emit.count, media } }, null, 2)}\n`,
  );
  await appendFile(
    path.join(OPS_DIR, "log.txt"),
    `${now} promoted templates=${emit.count} media=${
      media ? `${media.downloaded}d/${media.fromCache}c/${media.skipped}s/${media.failed}f` : "skip(only-html)"
    }\n`,
  );

  console.log(
    JSON.stringify({
      templates: emit.count,
      promoted: true,
      ...(media ? { media } : { media: null, note: "only-html: gate (3) pulado" }),
      gate: "pass",
    }),
  );
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});