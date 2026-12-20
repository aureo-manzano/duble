// scripts/env.ts — lê .env.worker (sobrescreve process.env) e depois .env.local (só preenche).
// SÍNCRONO e SEM imports: deve ser importado ANTES de qualquer módulo que leia process.env
// no nível do módulo (lib/db.ts e lib/config.ts capturam DATABASE_URL/OLLAMA_URL no top-level;
// com import estático, ESM avalia as dependências antes do corpo de worker.ts → env vazio).
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

function loadEnv(file: string, overwrite: boolean): void {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!m) continue;
    const v = m[2].replace(/^["']|["']$/g, "");
    if (overwrite || !(m[1] in process.env)) process.env[m[1]] = v;
  }
}

// Neon pooler exige SSL; node-postgres recusa conexão "insecure" se sslmode não vier no objeto
// (na URL de conexão é ignorado). Lib global process.env.sslmode NÃO alcança o pg → setar no Pool.
loadEnv(path.join(root, ".env.worker"), true);
loadEnv(path.join(root, ".env.local"), false);

// PATH: launchd dá PATH mínimo (~/.bin:/usr/bin:/bin) — ffmpeg say e curl ficam fora.
// Adiciona os dirs mise/ffmpeg/homebrew se ausentes (render.ts faz exec de tudo isso via PATH).
const EXTRA_PATH = [
  path.join(process.env.HOME ?? "", ".local/share/mise/installs/ffmpeg/latest/bin"),
  "/opt/homebrew/bin",
  "/usr/local/bin",
];
process.env.PATH = [process.env.PATH ?? "", ...EXTRA_PATH].join(":");

export {};