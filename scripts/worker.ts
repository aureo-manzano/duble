// scripts/worker.ts — worker de vídeo do Mac (loop infinito, 30s).
// Rode: pnpm exec tsx scripts/worker.ts  (ou via LaunchAgent com.duble.worker)
// Lê env de .env.worker (sobrescreve process.env); senão cai no .env.local (não sobrescreve).
// "./env" DEVE ser o primeiro import: ESM avalia imports em ordem de declaração, então o env
// é aplicado antes de lib/db.ts/lib/config.ts lerem process.env no top-level (BUG e4ff3f7:
// imports estáticos de lib/* eram avaliados antes do loadEnv → DATABASE_URL undefined → pool null silencioso).
import "./env";
import { Pool } from "pg";
import { claimNextVideo, requeueZumbis, uploadToBlob } from "../lib/worker-core";
import { runPipeline } from "../lib/pipeline";

const INTERVALO_MS = 30_000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function tick(pool: Pool): Promise<void> {
  const requeued = await requeueZumbis();
  if (requeued > 0) console.log(`worker: ${requeued} zumbi(s) requeued`);

  const id = await claimNextVideo();
  if (!id) {
    console.log(`worker: tick no-op (fila vazia, ${new Date().toISOString()})`);
    return;
  }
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
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.error("worker: pool null — DATABASE_URL ausente (.env.worker/.env.local); rodando sem banco");
  }
  // Neon (pooler) recusa conexão não-SSL do node-postgres; ssl na URL é ignorado pela lib.
  const pool = new Pool({ connectionString: dbUrl, ssl: dbUrl ? { rejectUnauthorized: false } : undefined });
  pool.on("error", (e) => console.error("worker: erro de pool —", e.message));
  console.log(
    `worker: up (intervalo ${INTERVALO_MS / 1000}s, db=${dbUrl ? dbUrl.replace(/:[^:@/]*@/, ":***@") : "SEM URL"}, blob=${Boolean(process.env.BLOB_READ_WRITE_TOKEN)})`,
  );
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