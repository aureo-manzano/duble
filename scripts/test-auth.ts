// test-auth.ts — prova do magic link: aplica lib/auth-schema.sql no cluster local
// (5544), gera token, consome via consumeToken e confirma:
// (a) 2º uso do mesmo token falha; (b) token expirado falha; (c) cookie resolve o workspace.
// Rode com: pnpm exec tsx scripts/test-auth.ts
import { readFileSync } from "node:fs";
import path from "node:path";
import { randomBytes, createHash } from "node:crypto";
import { Pool } from "pg";
import { consumeToken, sha } from "../lib/auth-core";

const root = path.resolve(import.meta.dirname, "..");
for (const line of readFileSync(path.join(root, ".env.local"), "utf8").split("\n")) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^"|"$/g, "");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const email = `teste-auth-${Date.now()}@exemplo.com`;
let failures = 0;
const check = (name: string, cond: boolean) => {
  console.log(`${cond ? "PASS" : "FAIL"} ${name}`);
  if (!cond) failures++;
};

async function main(): Promise<void> {
  // 1. Aplica o schema de auth (idempotente).
  const sql = readFileSync(path.join(root, "lib/auth-schema.sql"), "utf8");
  await pool.query(sql);
  check("auth-schema.sql aplicado", true);

  // 2. Gera token igual à rota magic-link: 32 bytes, hash sha256, expira 15 min.
  const token = randomBytes(32).toString("hex");
  await pool.query(
    `insert into login_tokens (token_hash, email, expires_at) values ($1, $2, now() + interval '15 minutes')`,
    [sha(token), email],
  );

  // 3. Consome: cria usuário + workspace + sessão.
  const r1 = await consumeToken(pool, token);
  check("primeiro uso ok", r1.ok === true);
  if (!r1.ok) throw new Error("consumeToken falhou no 1º uso");
  check("workspace criado (uuid)", /^[0-9a-f-]{36}$/.test(r1.workspaceId));
  check("sessão criada (sessionId)", r1.sessionId.length === 64);

  // 3b. Linhas no banco.
  const { rows: uRows } = await pool.query<{ workspace_id: string }>(
    `select workspace_id from users where email = $1`, [email]);
  check("users criado com workspace_id", uRows.length === 1 && uRows[0].workspace_id === r1.workspaceId);
  const { rows: wRows } = await pool.query<{ plan: string; credits_balance: number; slug: string }>(
    `select plan, credits_balance, slug from workspaces where id = $1`, [r1.workspaceId]);
  check("workspaces plan=free credits=2 slug derivado",
    wRows.length === 1 && wRows[0].plan === "free" && wRows[0].credits_balance === 2 && wRows[0].slug.startsWith("teste-auth-"));
  const { rows: mRows } = await pool.query<{ role: string }>(
    `select role from memberships where workspace_id = $1 and user_id = $2`, [r1.workspaceId, r1.userId]);
  check("membership owner", mRows.length === 1 && mRows[0].role === "owner");

  // (a) Segundo uso do mesmo token falha.
  const r2 = await consumeToken(pool, token);
  check("(a) 2º uso do mesmo token falha", r2.ok === false);

  // (b) Token expirado falha.
  const expired = randomBytes(32).toString("hex");
  await pool.query(
    `insert into login_tokens (token_hash, email, expires_at) values ($1, $2, now() - interval '1 hour')`,
    [sha(expired), email],
  );
  const r3 = await consumeToken(pool, expired);
  check("(b) token expirado falha", r3.ok === false);

  // (c) Cookie resolve o workspace do usuário (mesma query de lib/auth.ts).
  const { rows: sess } = await pool.query<{ workspace_id: string | null }>(
    `select u.workspace_id
       from auth_sessions s
       join users u on u.id = s.user_id
      where s.id_hash = $1 and s.expires_at > now()`,
    [sha(r1.sessionId)],
  );
  check("(c) cookie resolve o workspace do usuário",
    sess.length === 1 && sess[0].workspace_id === r1.workspaceId);

  // 4º uso do mesmo e-mail reutiliza usuário/workspace (idempotência do e-mail).
  const token2 = randomBytes(32).toString("hex");
  await pool.query(
    `insert into login_tokens (token_hash, email, expires_at) values ($1, $2, now() + interval '15 minutes')`,
    [sha(token2), email],
  );
  const r4 = await consumeToken(pool, token2);
  check("novo token do mesmo e-mail reusa usuário",
    r4.ok === true && r4.workspaceId === r1.workspaceId && r4.userId === r1.userId);

  await pool.end();
  console.log(failures === 0 ? "OK" : `${failures} falha(s)`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => { console.error(e); process.exit(1); });
