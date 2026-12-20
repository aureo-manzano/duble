import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { statSync } from 'node:fs';
import path from 'node:path';
import { renderVideo, type Aspect } from '../lib/render';

const exec = promisify(execFile);

async function main(): Promise<void> {
  const img = '/tmp/orkestrion_demo_actor.jpg';
  await exec('curl', ['-fsSL', '-o', img, 'https://i.pravatar.cc/1000?img=47'], {
    maxBuffer: 1024 * 1024,
  });

  const segments = [
    'Se você acorda cansada todo dia, presta atenção nisso.',
    'Esse suplemento mudou minha rotina em duas semanas.',
    'Clica no link e vê o preço de hoje.',
  ];

  // Prova dos 3 formatos: 9:16, 4:5 e 1:1 (com B-roll placeholder).
  for (const aspect of ['9:16', '4:5', '1:1'] as Aspect[]) {
    const result = await renderVideo({
      segments,
      actor: { imgUrl: img, genero: 'F' },
      template: { id: 'demo', duracao_s: 15 },
      cta: 'clique no link',
      outDir: '/tmp',
      id: `orkestrion_demo_${aspect.replace(':', 'x')}`,
      watermark: '@orkestrion',
      aspect,
      brollImgUrl: '/tmp/orkestrion_demo_actor.jpg',
    });

    const size = statSync(result.path).size;
    console.log(`mp4 [${aspect}]: ${result.path} (${(size / 1024).toFixed(0)} KB) duration_s: ${result.duration_s.toFixed(2)}`);

    if (size <= 100 * 1024 || result.duration_s <= 3) process.exit(1);
  }
}

main().then(
  () => process.exit(0),
  (e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  },
);