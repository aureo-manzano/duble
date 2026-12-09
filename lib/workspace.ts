// Workspace efetivo + débito/crédito de créditos com ledger.
import { getPool, query } from "./db";
import { getDemoWorkspace } from "./auth";

export type Ws = {
  workspace_id: string;
  credits: number;
  plan: string;
};

/** Workspace do cookie ws (senão demo) com saldo/plan reais do banco. */
export async function getWs(): Promise<Ws> {
  const { workspace_id } = await getDemoWorkspace();
  const { rows } = await query<{ plan: string; credits_balance: number }>(
    `select plan, credits_balance from workspaces where id = $1`,
    [workspace_id],
  );
  if (rows.length === 0) throw new Error(`Workspace não encontrado: ${workspace_id}`);
  return {
    workspace_id,
    credits: rows[0].credits_balance,
    plan: rows[0].plan,
  };
}

/**
 * Debita `n` créditos em transação (SELECT FOR UPDATE → UPDATE → ledger).
 * Free com saldo 0 permite UMA dívida (deixa o saldo em -n); depois disso bloqueia.
 * Throws: sem créditos, workspace sumiu ou ref_id inválido.
 */
export async function debit(
  wsId: string,
  n: number,
  reason: string,
  refId: string | null = null,
): Promise<number> {
  const pool = getPool(); if (!pool) throw new Error("Banco indisponível: configure DATABASE_URL"); const c = await pool.connect();
  try {
    await c.query("begin");
    const { rows } = await c.query<{ plan: string; credits_balance: number }>(
      `select plan, credits_balance from workspaces where id = $1 for update`,
      [wsId],
    );
    if (rows.length === 0) throw new Error(`Workspace não encontrado: ${wsId}`);
    const { plan, credits_balance } = rows[0];
    if (credits_balance < n && !(plan === "free" && credits_balance <= 0)) {
      throw new Error(`Créditos insuficientes: saldo=${credits_balance} precisa=${n}`);
    }
    const balance = credits_balance - n;
    await c.query(`update workspaces set credits_balance = $2 where id = $1`, [wsId, balance]);
    await c.query(
      `insert into credit_ledger (workspace_id, delta, reason, ref_id, balance_after)
       values ($1, $2, $3, $4, $5)`,
      [wsId, -n, reason, refId, balance],
    );
    await c.query("commit");
    return balance;
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

/** Credita `n` créditos (refund, topup) com ledger. */
export async function credit(
  wsId: string,
  n: number,
  reason: string,
  refId: string | null = null,
): Promise<number> {
  const pool = getPool(); if (!pool) throw new Error("Banco indisponível: configure DATABASE_URL"); const c = await pool.connect();
  try {
    await c.query("begin");
    const { rows } = await c.query<{ credits_balance: number }>(
      `select credits_balance from workspaces where id = $1 for update`,
      [wsId],
    );
    if (rows.length === 0) throw new Error(`Workspace não encontrado: ${wsId}`);
    const balance = rows[0].credits_balance + n;
    await c.query(`update workspaces set credits_balance = $2 where id = $1`, [wsId, balance]);
    await c.query(
      `insert into credit_ledger (workspace_id, delta, reason, ref_id, balance_after)
       values ($1, $2, $3, $4, $5)`,
      [wsId, n, reason, refId, balance],
    );
    await c.query("commit");
    return balance;
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}