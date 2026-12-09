import { Pool } from "pg";

const url = process.env.DATABASE_URL;

const g = globalThis as unknown as { dublePool?: Pool };

export function getPool(): Pool | null {
  if (g.dublePool) return g.dublePool;
  if (!url) return null;
  try {
    const p = new Pool({ connectionString: url });
    g.dublePool = p;
    return p;
  } catch {
    return null;
  }
}

export function query<T = unknown>(
  text: string,
  params?: unknown[],
): Promise<{ rows: T[]; rowCount: number }> {
  const pool = getPool();
  if (!pool) return Promise.resolve({ rows: [], rowCount: 0 });
  return pool.query(text, params as never[]).then((r) => ({
    rows: r.rows as T[],
    rowCount: r.rowCount ?? 0,
  }));
}
