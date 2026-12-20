// Núcleo de auth (magic link) sem Next — testável via scripts/test-auth.ts.
// Rota /api/auth/verify usa as mesmas funções.
import type { Pool } from "pg";
import { createHash, randomBytes } from "node:crypto";

export const sha = (v: string): string => createHash("sha256").update(v).digest("hex");

export type AuthResult =
  | { ok: true; userId: string; workspaceId: string; sessionId: string; email: string }
  | { ok: false; error: string };

// Slug único derivado do e-mail; em colisão, sufixo aleatório.
export function slugBase(email: string): string {
  const local = email.split("@")[0].replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
  return `${local || "ws"}-${sha(email).slice(0, 8)}`;
}

export async function consumeToken(pool: Pool, token: string): Promise<AuthResult> {
  const hash = sha(token);

  // used_at só é gravado se o token estava válido (1ª vez).
  const { rows: tRows } = await pool.query<{ email: string }>(
    `update login_tokens set used_at = now()
      where token_hash = $1 and used_at is null and expires_at > now()
      returning email`,
    [hash],
  );
  const email = tRows[0]?.email;
  if (!email) return { ok: false, error: "link" };

  // Usuário + workspace próprios (primeiro uso do e-mail).
  const { rows: uRows } = await pool.query<{ id: string; workspace_id: string | null }>(
    `select id, workspace_id from users where email = $1`,
    [email],
  );
  let userId = uRows[0]?.id;
  let workspaceId = uRows[0]?.workspace_id ?? null;

  if (!userId) {
    const wsRes = await pool
      .query<{ id: string }>(
        `insert into workspaces (name, slug, plan, credits_balance) values ($1, $2, 'free', 2) returning id`,
        [`Workspace ${email}`, slugBase(email)],
      )
      .catch(async () => {
        // slug colidiu → sufixo aleatório
        return pool.query<{ id: string }>(
          `insert into workspaces (name, slug, plan, credits_balance)
           values ($1, $2 || '-' || substr(gen_random_uuid()::text, 1, 8), 'free', 2) returning id`,
          [`Workspace ${email}`, slugBase(email)],
        );
      });
    workspaceId = wsRes.rows[0].id;

    const u = await pool
      .query<{ id: string }>(
        `insert into users (email, workspace_id) values ($1, $2) returning id`,
        [email, workspaceId],
      )
      .catch(async () => {
        // corrida: outro request criou o usuário entre o select e o insert
        return pool.query<{ id: string }>(`select id from users where email = $1`, [email]);
      });
    userId = u.rows[0].id;

    // Membership owner (best-effort).
    await pool
      .query(
        `insert into memberships (workspace_id, user_id, role, accepted_at) values ($1, $2, 'owner', now())`,
        [workspaceId, userId],
      )
      .catch(() => {});
  }

  // Sessão de 30 dias; cookie 'ws' = id aleatório, guardado como sha256.
  const sessionId = randomBytes(32).toString("hex");
  await pool.query(
    `insert into auth_sessions (id_hash, user_id, expires_at) values ($1, $2, now() + interval '30 days')`,
    [sha(sessionId), userId],
  );

  return { ok: true, userId, workspaceId: workspaceId!, sessionId, email };
}
