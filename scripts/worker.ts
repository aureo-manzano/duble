// scripts/worker.ts — worker de vídeo do Mac (loop infinito, 30s).
// Rode: pnpm exec tsx scripts/worker.ts  (ou via LaunchAgent com.duble.worker)
// Lê env de .env.worker (sobrescreve process.env); senão cai no .env.local (não sobrescreve).
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import { claimNextVideo, requeueZumbis, uploadToBlob } from "../lib/worker-core";
import { runPipeline } from "../lib/pipeline";

const root = path.resolve(import.meta.dirname, "..");

// .env.worker tem prioridade total; .env.local só preenche o que falta.
function loadEnv(file: string, overwrite: boolean): void {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (!m) continue;
    const v = m[2].replace(/^["']|["']$/g, "");
    if (overwrite || !(m[1] in process.env)) process.env[m[1]] = v;
  }
}
loadEnv(path.join(root, ".env.worker"), true);
loadEnv(path.join(root, ".env.local"), false);

const INTERVALO_MS = 30_000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function tick(pool: Pool): Promise<void> {
  const requeued = await requeueZumbis();
  if (requeued > 0) console.log(`worker: ${requeued} zumbi(s) requeued`);

  const id = await claimNextVideo();
  if (!id) return;
  console.log(`worker: claimed ${id}`);
  try {
    await runPipeline(id); // já avança estágios até 'ready' (ou marca 'failed' internamente)
    if (await uploadToBlob(id)) console.log(`worker: ${id} uploaded ao blob`);
    const { rows } = await pool.query<{ status: string }>(`select status from videos where id = $1`, [id]);
    console.log(`worker: ${id} → ${rows[0]?.status ?? "?"}`);
  } catch (e) {
    const detail = (e instanceof Error ? e.message : String(e)).slice(0, 800);
    await pool.query(
      `update videos set status='failed', error_code='worker', error_detail=$2, updated_at=now() where id=$1`,
      [id, detail],
    );
    await pool.query(`insert into failures (video_id, stage, code, detail) values ($1, 'worker', 'worker', $2)`, [id, detail]);
    console.error(`worker: ${id} falhou — ${detail}`);
  }
}

async function main(): Promise<void> {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  console.log(`worker: up (intervalo ${INTERVALO_MS / 1000}s, blob=${Boolean(process.env.BLOB_READ_WRITE_TOKEN)})`);
  for (;;) {
    try {
      await tick(pool);
    } catch (e) {
      console.error("worker: tick falhou —", e instanceof Error ? e.message : e);
    }
    await sleep(INTERVALO_MS);
  }
}

main().catch((e) => {
  console.error("worker: fatal —", e instanceof Error ? e.message : e);
  process.exit(1);
});