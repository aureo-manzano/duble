import { Pool } from "pg";

const url = process.env.DATABASE_URL;

const g = globalThis as unknown as { orkestrionPool?: Pool };

export function getPool(): Pool | null {
  if (g.orkestrionPool) return g.orkestrionPool;
  if (!url) return null;
  try {
    // Neon pooler exige SSL; node-postgres ignora sslmode na URL (e ssl na URL vira string).
    const p = new Pool({
      connectionString: url,
      ssl: /neon\.tech/.test(url) ? { rejectUnauthorized: false } : undefined,
    });
    g.orkestrionPool = p;
    return p;
  } catch {
    return null;
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function query<T = unknown>(
  text: string,
  params?: unknown[],
  wsId?: string,
): Promise<{ rows: T[]; rowCount: number }> {
  const pool = getPool();
  if (!pool) return { rows: [], rowCount: 0 };
  try {
    // wsId que não é uuid (ex: slug "ws_demo" vindo do cookie) faria
    // current_setting(...)::uuid dar erro na policy → cai no fail-soft silencioso.
    if (!wsId || !UUID.test(wsId)) {
      const r = await pool.query(text, params as never[]);
      return { rows: r.rows as T[], rowCount: r.rowCount ?? 0 };
    }
    // Conexão dedicada: RLS exige app.workspace na MESMA sessão.
    // is_local=false porque em autocommit cada statement é sua transação (true se perderia na query seguinte);
    // reset no final para a conexão voltar ao pool limpa.
    const c = await pool.connect();
    try {
      await c.query(`select set_config('app.workspace', $1, false)`, [wsId]);
      const r = await c.query(text, params as never[]);
      await c.query(`select set_config('app.workspace', '', false)`).catch(() => {});
      return { rows: r.rows as T[], rowCount: r.rowCount ?? 0 };
    } finally {
      c.release();
    }
  } catch (e) {
    console.error(`db: query falhou — ${(e instanceof Error ? e.message : String(e)).slice(0, 400)}`);
    return { rows: [], rowCount: 0 };
  }
}
