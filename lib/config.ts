/**
 * Credenciais externas do Orkestrion.
 *
 * Todas são opcionais. O app funciona em modo local (mock) sem nenhuma delas.
 * Quando você configurar as variáveis de ambiente no Vercel, os serviços reais
 * são ativados automaticamente.
 *
 * Copie lib/config.env.example para .env.local e preencha com suas chaves.
 */

export const env = {
  // Banco de dados (obrigatório para persistência real; opcional para modo local)
  DATABASE_URL: process.env.DATABASE_URL ?? "",

  // Ollama (rotas de IA local - já funciona sem credencial)
  OLLAMA_URL: process.env.OLLAMA_URL ?? "http://127.0.0.1:11434",
  OLLAMA_MODEL: process.env.OLLAMA_MODEL ?? "qwen4-livre:latest",

  // Lipsync - Sync.so (fallback Hedra)
  SYNC_API_KEY: process.env.SYNC_API_KEY ?? "",
  SYNC_BASE_URL: process.env.SYNC_BASE_URL ?? "https://api.sync.so",
  HEDRA_API_KEY: process.env.HEDRA_API_KEY ?? "",

  // Whisper ALIGN (transcrição com timestamps por palavra)
  WHISPER_BIN: process.env.WHISPER_BIN ?? "",

  // Export plataformas de anúncios
  META_APP_ID: process.env.META_APP_ID ?? "",
  META_APP_SECRET: process.env.META_APP_SECRET ?? "",
  TIKTOK_APP_ID: process.env.TIKTOK_APP_ID ?? "",
  TIKTOK_APP_SECRET: process.env.TIKTOK_APP_SECRET ?? "",

  // Pagamentos
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY ?? "",
  STRIPE_PUBLISHABLE_KEY: process.env.STRIPE_PUBLISHABLE_KEY ?? "",
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET ?? "",
  // PIX OpenPix/Woovi (OAuth2 client_credentials)
  OPENPIX_CLIENT_ID: process.env.OPENPIX_CLIENT_ID ?? "",
  OPENPIX_CLIENT_SECRET: process.env.OPENPIX_CLIENT_SECRET ?? "",
  OPENPIX_WEBHOOK_SECRET: process.env.OPENPIX_WEBHOOK_SECRET ?? "",
  OPENPIX_APP_BASE_URL: process.env.OPENPIX_APP_BASE_URL ?? "https://api.openpix.com.br",

  // Auth
  AUTH_PROVIDER: process.env.AUTH_PROVIDER ?? "cookie", // cookie | clerk | supabase
  AUTH_SECRET: process.env.AUTH_SECRET ?? "",

  // App
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",

  // Modo do pipeline: '' (default) = in-process (POST /api/videos roda runPipeline direto);
  // 'worker' = produção: vídeo fica 'queued' e o worker do Mac (scripts/worker.ts) executa.
  PIPELINE_MODE: process.env.PIPELINE_MODE ?? "",
};

export function hasStripe(): boolean {
  return Boolean(env.STRIPE_SECRET_KEY);
}

export function hasPix(): boolean {
  return Boolean(env.OPENPIX_CLIENT_ID && env.OPENPIX_CLIENT_SECRET);
}

export function hasSync(): boolean {
  return Boolean(env.SYNC_API_KEY);
}

export function hasHedra(): boolean {
  return Boolean(env.HEDRA_API_KEY);
}

export function hasMeta(): boolean {
  return Boolean(env.META_APP_ID && env.META_APP_SECRET);
}

export function hasTiktok(): boolean {
  return Boolean(env.TIKTOK_APP_ID && env.TIKTOK_APP_SECRET);
}

export function hasDb(): boolean {
  return Boolean(env.DATABASE_URL);
}
