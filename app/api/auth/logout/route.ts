// POST /api/auth/logout — apaga a sessão do cookie 'ws' e limpa o cookie.
export const runtime = "nodejs";
export const maxDuration = 15;

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { getPool } from "@/lib/db";
import { verifyWs, WS_COOKIE } from "@/lib/auth-sign";

const sha = (v: string) => createHash("sha256").update(v).digest("hex");

export async function POST() {
  try {
    const jar = await cookies();
    const raw = jar.get(WS_COOKIE)?.value;
    const sessionId = verifyWs(raw);
    if (sessionId) {
      const pool = getPool();
      if (pool) {
        await pool.query(`delete from auth_sessions where id_hash = $1`, [sha(sessionId)]).catch(() => {});
      }
    }
    jar.set(WS_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
