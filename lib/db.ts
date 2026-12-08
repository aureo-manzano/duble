import { Pool } from "pg";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL não definida");

// Singleton: evita abrir um pool por hot-reload.
const g = globalThis as unknown as { dublePool?: Pool };
export const pool = g.dublePool ?? new Pool({ connectionString: url });
if (!g.dublePool) g.dublePool = pool;

export function query<T = unknown>(
  text: string,
  params?: unknown[],
): Promise<{ rows: T[]; rowCount: number }> {
  return pool.query(text, params as never[]).then((r) => ({
    rows: r.rows as T[],
    rowCount: r.rowCount ?? 0,
  }));
}
