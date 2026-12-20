// GET /api/auth/verify?token=... — consome o magic link e seta cookie 'ws'.
// Token inválido/expirado/já usado → /entrar?erro=link. Sucesso → /estudio.
export const runtime = "nodejs";
export const maxDuration = 15;

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { consumeToken } from "@/lib/auth-core";
import { signWs, WS_COOKIE } from "@/lib/auth-sign";

export async function GET(req: Request) {
  try {
    const token = new URL(req.url).searchParams.get("token") ?? "";
    const base = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
    const back = (err?: string) => NextResponse.redirect(`${base}/entrar${err ? `?erro=${err}` : ""}`);

    const pool = getPool();
    if (!token || !pool) return back("link");

    const res = await consumeToken(pool, token);
    if (!res.ok) return back(res.error);

    const jar = await cookies();
    jar.set(WS_COOKIE, signWs(res.sessionId), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return NextResponse.redirect(`${base}/estudio`);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
