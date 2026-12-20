import { cookies } from "next/headers";
import { verifyWs, WS_COOKIE } from "./auth-sign";
import { getPool } from "./db";
import { sha } from "./auth-core";

export type Workspace = {
  workspace_id: string;
  credits: number;
};

// Workspace do visitante logado: cookie 'ws' guarda o id da sessão;
// auth_sessions liga a sessão ao usuário e o usuário ao workspace próprio.
// Quando AUTH_SECRET está definido, o cookie é assinado (id.mac) e validado.
// Sem sessão válida → "ws_demo"; getWs() exige sessão em produção.
export async function getDemoWorkspace(): Promise<Workspace> {
  const jar = await cookies();
  const raw = jar.get(WS_COOKIE)?.value;
  const sessionId = verifyWs(raw);

  if (sessionId) {
    const pool = getPool();
    if (pool) {
      const { rows } = await pool.query<{ workspace_id: string | null }>(
        `select u.workspace_id
           from auth_sessions s
           join users u on u.id = s.user_id
          where s.id_hash = $1 and s.expires_at > now()`,
        [sha(sessionId)],
      );
      const wsId = rows[0]?.workspace_id;
      if (wsId) {
        // Saldo real do workspace do usuário.
        const w = await pool.query<{ credits_balance: number }>(
          `select credits_balance from workspaces where id = $1`,
          [wsId],
        );
        return { workspace_id: wsId, credits: w.rows[0]?.credits_balance ?? 2 };
      }
    }
  }

  return { workspace_id: "ws_demo", credits: 2 };
}
