// scripts/test-worker.ts — teste local da lógica do worker (sem LaunchAgent, sem blob).
// Rode: pnpm exec tsx scripts/test-worker.ts
// Prova: (1) claim atômico pega vídeo 'queued' mais antigo; (2) runPipeline → status ready + mp4 >1024B;
// (3) requeue de zumbi: vídeo 'composing' com updated_at antigo → 'queued'.
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { Pool } from "pg";

const root = path.resolve(import.meta.dirname, "..");
for (const line of readFileSync(path.join(root, ".env.local"), "utf8").split("\n")) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}
if (process.env.BLOB_READ_WRITE_TOKEN) delete process.env.BLOB_READ_WRITE_TOKEN; // caminho testado = sem blob

const WS_ID = "00000000-0000-4000-8000-000000000001";
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function main(): Promise<void> {
  const { claimNextVideo, requeueZumbis, uploadToBlob } = await import("../lib/worker-core");
  const { runPipeline } = await import("../lib/pipeline");

  let fails = 0;
  const check = (nome: string, ok: boolean, extra = ""): void => {
    console.log(`CHECK ${nome} ${ok ? "ok" : "FAIL"}${extra ? ` ${extra}` : ""}`);
    if (!ok) fails++;
  };

  // fixture 1: zumbi 'composing' parado há 1h — DEVE ser requeued (e ser o mais antigo).
  const zombieId = randomUUID();
  const { rows: zIns } = await pool.query<{ id: string }>(
    `insert into scripts (workspace_id, actor_id, framework, hook_text, body_text, cta_text, hook_score, model_used, tokens_in, tokens_out)
     values ($1, null, 'pas-so', 'Zumbi.', $2, $3, 8, 'ollama/demo', 0, 0) returning id`,
    [WS_ID, "Teste de requeue: dorme melhor e render mais.", "Clica no link."],
  );
  await pool.query(
    `insert into videos (id, workspace_id, script_id, status, progress, duration_s, created_at, updated_at)
     values ($1, $2, $3, 'composing', 60, 10, now() - interval '2 hours', now() - interval '1 hour')`,
    [zombieId, WS_ID, zIns[0].id],
  );

  // fixture 2: fila normal (mais nova que o zumbi).
  const { rows: sIns } = await pool.query<{ id: string }>(
    `insert into scripts (workspace_id, actor_id, framework, hook_text, body_text, cta_text, hook_score, model_used, tokens_in, tokens_out)
     values ($1, null, 'pas-so', $2, $3, $4, 8, 'ollama/demo', 0, 0) returning id`,
    [WS_ID, "Café às 18h e sono às 22h?", "Esse suplemento mudou minha rotina em duas semanas.", "Clica no link."],
  );
  const videoId = randomUUID();
  await pool.query(
    `insert into videos (id, workspace_id, script_id, status, progress, duration_s)
     values ($1, $2, $3, 'queued', 0, 15)`,
    [videoId, WS_ID, sIns[0].id],
  );

  // (3) requeue: zumbi volta pra fila.
  const requeued = await requeueZumbis();
  const { rows: zRows } = await pool.query<{ status: string }>(`select status from videos where id = $1`, [zombieId]);
  check("requeue zumbi", zRows[0]?.status === "queued", `requeued=${requeued}`);

  // (1) claim atômico: pega o mais antigo 'queued' (= o zumbi, criado às -2h).
  const claimed = await claimNextVideo();
  check("claim atômico", claimed === zombieId, `claimed=${claimed ?? "null"} esperado=${zombieId}`);

  // claim vazio não é testável aqui (sempre há fila); idempotência: segundo claim pega o outro vídeo.
  const claimed2 = await claimNextVideo();
  check("segundo claim", claimed2 === videoId, `claimed2=${claimed2 ?? "null"}`);

  // (2) pipeline no vídeo claimed → ready + mp4 >1024B.
  await runPipeline(videoId);
  const { rows } = await pool.query<{ status: string; output_url: string | null }>(
    `select status, output_url from videos where id = $1`,
    [videoId],
  );
  const mp4 = path.join(root, "public", "videos", `${videoId}.mp4`);
  const size = existsSync(mp4) ? statSync(mp4).size : 0;
  check("pipeline ready", rows[0]?.status === "ready", `status=${rows[0]?.status ?? "?"}`);
  check("mp4 >1024B", size > 1024, `${size}B`);

  // blob ausente localmente: uploadToBlob é no-op.
  const uploaded = await uploadToBlob(videoId);
  check("blob skip local", uploaded === false);

  // limpa os fixtures.
  await pool.query(`delete from videos where id in ($1, $2)`, [zombieId, videoId]);
  await pool.query(`delete from scripts where id in ($1, $2)`, [zIns[0].id, sIns[0].id]);

  console.log(`TEST-WORKER ${fails === 0 ? "PASS" : "FAIL"}`);
  if (fails > 0) process.exitCode = 1;
}

main()
  .then(() => pool.end())
  .then(() => process.exit(process.exitCode ?? 0))
  .catch(async (e) => {
    console.error("TEST-WORKER FAIL —", e instanceof Error ? e.message : e);
    await pool.end().catch(() => {});
    process.exit(1);
  });