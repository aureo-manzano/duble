// S4: sincroniza mídia dos templates arcads — cache local (.arcads-cache/media) → public/videos.
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import {
  copyFile,
  mkdir,
  readFile,
  rename,
  stat,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import type { ArcadsCategory } from "./schema";
import { fetchMedia, jitter } from "./stealth";

const execFileAsync = promisify(execFile);

const CWD = process.cwd();

export type MediaStats = {
  downloaded: number;
  fromCache: number;
  published: number;
  skipped: number;
  failed: { slug: string; error: string }[];
  bytes: number;
};

type SyncOpts = {
  reencode?: boolean;
  limit?: number;
  assetsDir?: string;
  publicDir?: string;
  cacheDir?: string;
};

type Meta = {
  uuid: string;
  slug: string;
  posterSha: string;
  videoSha: string;
  source: "assets" | "download" | "reencode";
  bytes: number;
};

// Extrai o uuid do nome de arquivo de um URL arcads (ex.: "<uuid>.jpg" ou "<uuid>_sd.mp4").
export function uuidOf(url: string): string {
  const name = path.basename(new URL(url).pathname);
  const m = name.match(
    /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})[._]/i,
  );
  if (!m) throw new Error(`uuid não encontrado no arquivo: ${name}`);
  return m[1];
}

export async function sha256OfFile(p: string): Promise<string> {
  const buf = await readFile(p);
  return createHash("sha256").update(buf).digest("hex");
}

async function exists(p: string): Promise<boolean> {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

async function readMeta(p: string): Promise<Meta | null> {
  try {
    const raw = JSON.parse(await readFile(p, "utf8")) as unknown;
    if (typeof raw === "object" && raw !== null && "uuid" in raw) {
      return raw as Meta;
    }
    return null;
  } catch {
    return null;
  }
}

// Baixa via arquivo temporário + rename, para nunca deixar metade do arquivo no lugar.
async function downloadTo(url: string, dest: string): Promise<number> {
  const res = await fetchMedia(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} em ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const tmp = `${dest}.part`;
  await writeFile(tmp, buf);
  await rename(tmp, dest);
  return buf.byteLength;
}

async function reencode(src: string, dest: string, args: string[]): Promise<void> {
  await execFileAsync("ffmpeg", ["-y", "-i", src, ...args, dest], {
    maxBuffer: 16 * 1024 * 1024,
  });
}

export async function syncMedia(
  categories: ArcadsCategory[],
  opts?: SyncOpts,
): Promise<MediaStats> {
  const limit = opts?.limit ?? 40;
  const assetsDir = opts?.assetsDir ?? path.join(CWD, ".refs/assets");
  const publicDir = opts?.publicDir ?? path.join(CWD, "public/videos");
  const cacheDir = opts?.cacheDir ?? path.join(CWD, ".arcads-cache/media");

  const stats: MediaStats = {
    downloaded: 0,
    fromCache: 0,
    published: 0,
    skipped: 0,
    failed: [],
    bytes: 0,
  };
  let downloads = 0;

  for (const cat of categories) {
    for (const t of cat.templates) {
      const slug = t.id;
      try {
        // UUID pelo poster; o do vídeo deve ser o mesmo.
        const uuid = uuidOf(t.posterUrl);
        const videoUuid = uuidOf(t.videoUrl);
        if (uuid !== videoUuid) {
          throw new Error(
            `uuid divergente: poster ${uuid} ≠ video ${videoUuid}`,
          );
        }

        const cacheUuidDir = path.join(cacheDir, uuid);
        const cachePoster = path.join(cacheUuidDir, "poster.jpg");
        const cacheVideo = path.join(cacheUuidDir, "video.mp4");
        const cacheMeta = path.join(cacheUuidDir, "meta.json");
        const pubPoster = path.join(publicDir, `${uuid}.jpg`);
        const pubVideo = path.join(publicDir, `${uuid}.mp4`);
        const srcJpg = path.join(assetsDir, `${slug}.jpg`);
        const srcMp4 = path.join(assetsDir, `${slug}.mp4`);

        // 1. Cache completo e sha confere com o público → pula, sem rede.
        if (
          (await exists(pubPoster)) &&
          (await exists(pubVideo)) &&
          (await exists(cachePoster)) &&
          (await exists(cacheVideo))
        ) {
          const meta = await readMeta(cacheMeta);
          const pubPosterSha = await sha256OfFile(pubPoster);
          const pubVideoSha = await sha256OfFile(pubVideo);
          const cacheVideoSha = await sha256OfFile(cacheVideo);
          if (
            meta &&
            meta.posterSha === pubPosterSha &&
            meta.videoSha === pubVideoSha &&
            pubVideoSha === cacheVideoSha
          ) {
            stats.skipped++;
            continue;
          }
        }

        await mkdir(cacheUuidDir, { recursive: true });
        let source: Meta["source"];
        let bytes = 0;

        // 2. Artefato local já baixado (.refs/assets/<slug>.{jpg,mp4}).
        if ((await exists(srcJpg)) && (await exists(srcMp4))) {
          await copyFile(srcJpg, cachePoster);
          await copyFile(srcMp4, cacheVideo);
          bytes = (await stat(srcJpg)).size + (await stat(srcMp4)).size;
          source = "assets";
          stats.fromCache++;
        } else {
          // 3. Download via stealth, respeitando o limit de downloads por execução.
          if (downloads >= limit) {
            throw new Error("limit");
          }
          downloads++;
          await jitter(1500, 5000);
          bytes += await downloadTo(t.posterUrl, cachePoster);
          await jitter(1500, 5000);
          bytes += await downloadTo(t.videoUrl, cacheVideo);
          source = "download";
          stats.downloaded++;
        }

        // Re-encode opcional; se o ffmpeg falhar, mantém o original.
        if (opts?.reencode) {
          await reencode(cachePoster, `${cachePoster}.re.jpg`, [
            "-frames:v",
            "1",
            "-q:v",
            "3",
          ]);
          await rename(`${cachePoster}.re.jpg`, cachePoster);
          await reencode(cacheVideo, `${cacheVideo}.re.mp4`, [
            "-map_metadata",
            "-1",
            "-c:v",
            "libx264",
            "-crf",
            "23",
            "-preset",
            "veryfast",
            "-c:a",
            "aac",
            "-b:a",
            "128k",
            "-movflags",
            "+faststart",
          ]);
          await rename(`${cacheVideo}.re.mp4`, cacheVideo);
          bytes = (await stat(cachePoster)).size + (await stat(cacheVideo)).size;
          source = "reencode";
        }

        const posterSha = await sha256OfFile(cachePoster);
        const videoSha = await sha256OfFile(cacheVideo);
        const meta: Meta = { uuid, slug, posterSha, videoSha, source, bytes };
        await writeFile(cacheMeta, JSON.stringify(meta, null, 2));
        stats.bytes += bytes;

        // Publica: cache → public, mesmo esquema de nomes de templates-data.ts.
        await mkdir(publicDir, { recursive: true });
        await copyFile(cachePoster, pubPoster);
        await copyFile(cacheVideo, pubVideo);
        stats.published++;
      } catch (err) {
        stats.failed.push({
          slug,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }
  }

  return stats;
}