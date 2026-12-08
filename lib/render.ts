import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const exec = promisify(execFile);

const FONT_BOLD = '/System/Library/Fonts/Supplemental/Arial Black.ttf';
const FONT_REG = '/System/Library/Fonts/Supplemental/Arial.ttf';
const CTA_DUR_S = 1.5;

export interface RenderOptions {
  segments: string[];
  actor: { imgUrl: string; genero: 'F' | 'M' };
  template: { id: string; duracao_s: number };
  cta: string;
  outDir: string;
  id: string;
  watermark?: string;
}

export interface RenderResult {
  path: string;
  duration_s: number;
  thumb: string;
}

async function run(bin: string, args: string[], label: string): Promise<void> {
  try {
    await exec(bin, args, { maxBuffer: 64 * 1024 * 1024 });
  } catch (e) {
    const err = e as { stderr?: string; message?: string };
    const detail = (err.stderr || err.message || '').trim().slice(-800);
    throw new Error(`${label} falhou:\n${detail}`);
  }
}

async function probeDuration(file: string): Promise<number> {
  try {
    const { stdout } = await exec(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file],
      { maxBuffer: 1024 * 1024 },
    );
    return Number.parseFloat(stdout.trim());
  } catch {
    return Number.NaN;
  }
}

/** Caixa alta, quebrada em linhas de ~24 chars (palavras; palavra grande é cortada). */
function wrapCaps(text: string, max = 24): string {
  const lines: string[] = [];
  for (const word of text.toUpperCase().split(/\s+/).filter(Boolean)) {
    if (word.length > max) {
      for (let i = 0; i < word.length; i += max) lines.push(word.slice(i, i + max));
      continue;
    }
    const last = lines[lines.length - 1];
    if (last !== undefined && last.length + 1 + word.length <= max) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else {
      lines.push(word);
    }
  }
  return lines.join('\n');
}

function drawtext(file: string, font: string, extra: string): string {
  return `drawtext=fontfile='${font}':textfile='${file}':${extra}`;
}

export async function renderVideo(opts: RenderOptions): Promise<RenderResult> {
  const { segments, actor, cta, outDir, id, watermark } = opts;
  mkdirSync(outDir, { recursive: true });
  const work = mkdtempSync(path.join(os.tmpdir(), `duble-render-`));

  try {
    // --- imagem do ator -----------------------------------------------
    let img = actor.imgUrl;
    if (/^https?:\/\//i.test(img)) {
      img = path.join(work, `${id}.jpg`);
      await run('curl', ['-fsSL', '-o', img, actor.imgUrl], 'curl ator');
    }
    if (!existsSync(img)) throw new Error(`Imagem do ator não encontrada: ${actor.imgUrl}`);

    // --- voz -------------------------------------------------------------
    const voz = actor.genero === 'F' ? 'Fernanda' : 'Felipe';
    const wavFiles: string[] = [];
    const segDurs: number[] = [];

    for (let i = 0; i < segments.length; i++) {
      const wav = path.join(work, `seg_${i}.wav`);
      const aiff = path.join(work, `seg_${i}.aiff`);
      let ok = false;
      for (let attempt = 0; attempt < 3 && !ok; attempt++) {
        try {
          await run('say', ['-v', voz, '-o', aiff, segments[i]], `say ${voz} seg ${i}`);
          await run(
            'ffmpeg',
            ['-y', '-i', aiff, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', wav],
            `ffmpeg wav seg ${i}`,
          );
          ok = true;
        } catch {
          if (attempt === 2) {
            // fallback: 1s de silêncio (ruído anullsrc)
            await run(
              'ffmpeg',
              ['-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', '1', '-c:a', 'pcm_s16le', wav],
              `ffmpeg anullsrc seg ${i}`,
            );
          }
        }
      }
      wavFiles.push(wav);
      const d = await probeDuration(wav);
      segDurs.push(Number.isFinite(d) && d > 0 ? d : 1);
    }

    // --- áudio: concat + loudnorm + 1.5s de silêncio no fim ---------------
    const wavList = path.join(work, 'wav_list.txt');
    writeFileSync(wavList, wavFiles.map((f) => `file '${f}'\n`).join(''));
    const audioRaw = path.join(work, 'audio.wav');
    await run('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', wavList, '-c', 'copy', audioRaw], 'concat áudio');
    const audioNorm = path.join(work, 'audio_norm.wav');
    await run(
      'ffmpeg',
      [
        '-y', '-i', audioRaw,
        '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,apad=pad_dur=' + CTA_DUR_S,
        '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', audioNorm,
      ],
      'loudnorm áudio',
    );

    // --- watermark (opcional) --------------------------------------------
    let wmFilter = '';
    if (watermark) {
      const wmTxt = path.join(work, 'wm.txt');
      writeFileSync(wmTxt, watermark);
      wmFilter =
        ',' +
        drawtext(wmTxt, FONT_REG, 'fontcolor=white@0.7:fontsize=30:x=(w-text_w)/2:y=70');
    }

    // --- vídeo por segmento (Ken Burns + legenda) --------------------------
    const segVideos: string[] = [];
    for (let i = 0; i < segments.length; i++) {
      const frames = Math.max(1, Math.round(segDurs[i] * 30));
      // zoom alternado: even entra (1→1.12), odd sai (1.12→1) + offset vertical ímpar
      const z = i % 2 === 0 ? `min(1+0.0012*on,1.12)` : `max(1.12-0.0012*on,1.0)`;
      const dy = i % 2 === 0 ? -20 : 40;
      const yExpr = `max(0,min(ih-ih/zoom,(ih-ih/zoom)/2+${dy}))`;
      const capTxt = path.join(work, `cap_${i}.txt`);
      writeFileSync(capTxt, wrapCaps(segments[i]));
      const vf = [
        'scale=1400:2489:force_original_aspect_ratio=increase',
        'crop=1080:1920',
        `zoompan=z='${z}':x='(iw-iw/zoom)/2':y='${yExpr}':d=${frames}:s=1080x1920:fps=30`,
        drawtext(
          capTxt, FONT_BOLD,
          'fontcolor=white:fontsize=64:line_spacing=8:borderw=9:bordercolor=black@0.85:x=(w-text_w)/2:y=h*0.60',
        ),
      ].join(',') + wmFilter + ',format=yuv420p';

      const out = path.join(work, `seg_${i}.mp4`);
      await run(
        'ffmpeg',
        ['-y', '-i', img, '-vf', vf, '-r', '30', '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', out],
        `ffmpeg segmento ${i}`,
      );
      segVideos.push(out);
    }

    // --- cartão CTA --------------------------------------------------------
    const ctaTxt = path.join(work, 'cta.txt');
    writeFileSync(ctaTxt, wrapCaps(cta));
    const ctaVideo = path.join(work, 'cta.mp4');
    const ctaVf =
      drawtext(
        ctaTxt, FONT_BOLD,
        'fontcolor=white:fontsize=88:line_spacing=20:x=(w-text_w)/2:y=(h-text_h)/2',
      ) + wmFilter + ',format=yuv420p';
    await run(
      'ffmpeg',
      [
        '-y', '-f', 'lavfi', '-i', `color=c=0xc026d3:s=1080x1920:r=30:d=${CTA_DUR_S}`,
        '-vf', ctaVf, '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', ctaVideo,
      ],
      'cartão CTA',
    );

    // --- concat vídeo -------------------------------------------------------
    const allVideos = [...segVideos, ctaVideo];
    const vidList = path.join(work, 'vid_list.txt');
    writeFileSync(vidList, allVideos.map((f) => `file '${f}'\n`).join(''));
    const concatVideo = path.join(work, 'concat.mp4');
    await run(
      'ffmpeg',
      ['-y', '-f', 'concat', '-safe', '0', '-i', vidList, '-c', 'copy', concatVideo],
      'concat vídeo',
    );

    // --- mux final ------------------------------------------------------------
    const finalPath = path.join(outDir, `${id}.mp4`);
    await run(
      'ffmpeg',
      [
        '-y', '-i', concatVideo, '-i', audioNorm,
        '-map', '0:v:0', '-map', '1:a:0',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-pix_fmt', 'yuv420p',
        '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', finalPath,
      ],
      'mux final',
    );

    // --- thumb ------------------------------------------------------------------
    const thumb = path.join(outDir, `${id}.jpg`);
    await run('ffmpeg', ['-y', '-ss', '1', '-i', finalPath, '-frames:v', '1', '-vf', 'scale=540:960', thumb], 'thumb');

    const duration = await probeDuration(finalPath);
    if (!Number.isFinite(duration)) throw new Error(`ffprobe não retornou duração para ${finalPath}`);
    return { path: finalPath, duration_s: duration, thumb };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}