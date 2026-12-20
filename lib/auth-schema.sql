-- Schema de auth (magic link). Aditivo e idempotente: rode a qualquer momento.
-- Sem RLS: tabelas de auth, só o servidor as toca.
-- Aplicado por: psql "$DATABASE_URL" -f lib/auth-schema.sql

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  workspace_id uuid REFERENCES workspaces(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS login_tokens (
  token_hash text PRIMARY KEY,
  email text NOT NULL,
  expires_at timestamptz NOT NULL,
  used_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_login_tokens_email_created
  ON login_tokens (email, expires_at DESC);

CREATE TABLE IF NOT EXISTS auth_sessions (
  id_hash text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
