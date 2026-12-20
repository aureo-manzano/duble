import { Pool } from "pg";

const url = process.env.DATABASE_URL;

const g = globalThis as unknown as { orkestrionPool?: Pool };

export function getPool(): Pool | null {
  if (g.orkestrionPool) return g.orkestrionPool;
  if (!url) return null;
  try {
    const p = new Pool({ connectionString: url });
    g.orkestrionPool = p;
    return p;
  } catch {
    return null;
  }
}

export async function query<T = unknown>(
  text: string,
  params?: unknown[],
): Promise<{ rows: T[]; rowCount: number }> {
  const pool = getPool();
  if (!pool) return { rows: [], rowCount: 0 };
  try {
    const r = await pool.query(text, params as never[]);
    return { rows: r.rows as T[], rowCount: r.rowCount ?? 0 };
  } catch {
    return { rows: [], rowCount: 0 };
  }
}
