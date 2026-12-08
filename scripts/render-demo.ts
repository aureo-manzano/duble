import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { statSync } from 'node:fs';
import path from 'node:path';
import { renderVideo } from '../lib/render';

const exec = promisify(execFile);

async function main(): Promise<void> {
  const img = '/tmp/duble_demo_actor.jpg';
  await exec('curl', ['-fsSL', '-o', img, 'https://i.pravatar.cc/1000?img=47'], {
    maxBuffer: 1024 * 1024,
  });

  const result = await renderVideo({
    segments: [
      'Se você acorda cansada todo dia, presta atenção nisso.',
      'Esse suplemento mudou minha rotina em duas semanas.',
      'Clica no link e vê o preço de hoje.',
    ],
    actor: { imgUrl: img, genero: 'F' },
    template: { id: 'demo', duracao_s: 15 },
    cta: 'clique no link',
    outDir: '/tmp',
    id: 'duble_demo',
    watermark: '@duble',
  });

  const size = statSync(result.path).size;
  console.log(`mp4: ${result.path} (${(size / 1024).toFixed(0)} KB)`);
  console.log(`duration_s: ${result.duration_s.toFixed(2)}`);
  console.log(`thumb: ${result.thumb}`);

  if (size <= 100 * 1024 || result.duration_s <= 3) process.exit(1);
}

main().then(
  () => process.exit(0),
  (e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  },
);