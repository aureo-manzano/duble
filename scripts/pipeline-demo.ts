// scripts/pipeline-demo.ts — insere script+video demo (1º ator do banco), roda o
// pipeline real e prova que o vídeo sai pronto. Rode: pnpm exec tsx scripts/pipeline-demo.ts
import { readFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { Pool } from "pg";

const root = path.resolve(import.meta.dirname, "..");
for (const line of readFileSync(path.join(root, ".env.local"), "utf8").split("\n")) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const WS_ID = "00000000-0000-4000-8000-000000000001";
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function main(): Promise<void> {
  const { runPipeline } = await import("../lib/pipeline");

  const actors = await pool.query(
    `select id, base_image_url from actors where is_active = true and base_image_url is not null order by id limit 1`,
  );
  if (actors.rowCount === 0) throw new Error("Nenhum ator ativo no banco (rode o seed)");
  const actorId = actors.rows[0].id as string;

  const scriptId = randomUUID();
  await pool.query(
    `insert into scripts (id, workspace_id, actor_id, framework, hook_text, body_text, cta_text, hook_score, model_used, tokens_in, tokens_out)
     values ($1, $2, $3, 'pas-so', $4, $5, $6, 8, 'ollama/demo', 0, 0)`,
    [
      scriptId,
      WS_ID,
      actorId,
      "Se você toma café às 18h e dorme às 22h, olha isso.",
      "Esse suplemento mudou minha rotina em duas semanas. Durmo melhor e render mais. Minha parceira notou primeiro.",
      "Clica no link e vê o preço de hoje.",
    ],
  );

  const videoId = randomUUID();
  await pool.query(
    `insert into videos (id, workspace_id, script_id, status, progress, duration_s)
     values ($1, $2, $3, 'queued', 0, 15)`,
    [videoId, WS_ID, scriptId],
  );

  await runPipeline(videoId);

  const { rows } = await pool.query<{ status: string; output_url: string | null }>(
    `select status, output_url from videos where id = $1`,
    [videoId],
  );
  const row = rows[0];
  console.log(`DEMO ${row.status} ${row.output_url ?? "(sem url)"}`);

  const mp4 = path.join(root, "public", "videos", `${videoId}.mp4`);
  if (row.status !== "ready" || !existsSync(mp4) || statSync(mp4).size < 1024) {
    console.error(`DEMO FAIL — status=${row.status} arquivo=${existsSync(mp4) ? `${statSync(mp4).size}B` : "ausente"}`);
    process.exitCode = 1;
  }
}

main()
  .then(() => pool.end())
  .then(() => process.exit(process.exitCode ?? 0))
  .catch(async (e) => {
    console.error("DEMO FAIL —", e instanceof Error ? e.message : e);
    await pool.end().catch(() => {});
    process.exit(1);
  });