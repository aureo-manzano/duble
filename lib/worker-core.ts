// Núcleo do worker do Mac: claim atômico da fila, requeue de zumbis e upload p/ Vercel Blob.
// Reusado por scripts/worker.ts (loop de produção) e scripts/test-worker.ts (teste local).
import { createReadStream } from "node:fs";
import { query } from "./db";

const IN_FLIGHT = "'scripting','tts','align','aligning','lipsync','composing','encoding','uploading'";

/** Claim atômico: marca o vídeo mais antigo 'queued' como 'scripting'. Retorna o id, ou null se a fila está vazia.
 *  Atomicidade via UPDATE ... WHERE status='queued' RETURNING (0 rows = nada claimed). */
export async function claimNextVideo(): Promise<string | null> {
  const { rows } = await query<{ id: string }>(
    `update videos set status = 'scripting', progress = 5, error_code = null, error_detail = null, updated_at = now()
      where id = (select id from videos where status = 'queued' order by created_at limit 1)
        and status = 'queued'
      returning id`,
  );
  return rows[0]?.id ?? null;
}

/** Crash recovery: estágios em voo parados há >10 min (worker morreu no meio) voltam p/ 'queued'. */
export async function requeueZumbis(): Promise<number> {
  const { rowCount } = await query(
    `update videos set status = 'queued', progress = 0, updated_at = now()
      where status in (${IN_FLIGHT}) and updated_at < now() - interval '10 minutes'`,
  );
  return rowCount ?? 0;
}

/** Sobe mp4+jpg para o Vercel Blob (access public) e grava as URLs públicas no vídeo.
 *  Sem BLOB_READ_WRITE_TOKEN é no-op (local). Retorna true se fez upload. */
export async function uploadToBlob(videoId: string): Promise<boolean> {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) return false;
  const { put } = await import("@vercel/blob");
  const root = process.cwd();
  const up = await Promise.all(
    (["mp4", "jpg"] as const).map(async (ext) => {
      const res = await put(`videos/${videoId}.${ext}`, createReadStream(`${root}/public/videos/${videoId}.${ext}`), {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite: true,
      });
      return [ext, res.url] as const;
    }),
  );
  const urls = Object.fromEntries(up);
  await query(
    `update videos set output_url = $2, thumb_url = $3, updated_at = now() where id = $1`,
    [videoId, urls.mp4, urls.jpg],
  );
  return true;
}