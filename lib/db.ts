import { Pool } from "pg";

const url = process.env.DATABASE_URL;

// Singleton preguiçoso: não lança erro se DATABASE_URL faltar (ex.: build no Vercel sem banco).
// O pool só é criado quando query() é chamado pela primeira vez.
const g = globalThis as unknown as { dublePool?: Pool };
export function getPool(): Pool {
  if (g.dublePool) return g.dublePool;
  if (!url) throw new Error("DATABASE_URL não definida");
  const p = new Pool({ connectionString: url });
  g.dublePool = p;
  return p;
}

export function query<T = unknown>(
  text: string,
  params?: unknown[],
): Promise<{ rows: T[]; rowCount: number }> {
  return getPool().query(text, params as never[]).then((r) => ({
    rows: r.rows as T[],
    rowCount: r.rowCount ?? 0,
  }));
}
