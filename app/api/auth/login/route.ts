// POST /api/auth/login — cadastro/onboarding.
// Quando AUTH_PROVIDER=cookie (default), usa workspace demo via cookie.
// Para usar Clerk/Supabase, defina AUTH_PROVIDER e AUTH_SECRET no .env.local.
export const runtime = "nodejs";
export const maxDuration = 15;

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { resolveWsId } from "@/lib/resolveWs";
import { env } from "@/lib/config";
import { signWs, WS_COOKIE } from "@/lib/auth-sign";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { workspace = "ws_demo" } = body as { workspace?: string };

    // Se provedor não é cookie, delega para o provedor externo (stub — plugar SDK depois).
    if (env.AUTH_PROVIDER !== "cookie") {
      return NextResponse.json({
        ok: false,
        provider: env.AUTH_PROVIDER,
        note: `Configure o SDK do ${env.AUTH_PROVIDER} (AUTH_PROVIDER e AUTH_SECRET) para login real`,
      }, { status: 501 });
    }

    // Garante que o workspace existe (seed cria o demo; senão cria um mínimo).
    const wsId = await resolveWsId(workspace);
    const { rows } = await query<{ id: string; slug: string; plan: string; credits_balance: number }>(
      `select id, slug, plan, credits_balance from workspaces where id = $1`,
      [wsId],
      wsId,
    );
    let ws = rows[0];
    if (!ws) {
      const { rows: ins } = await query<{ id: string; slug: string; plan: string; credits_balance: number }>(
        `insert into workspaces (name, slug, plan, credits_balance) values ($1, $2, 'free', 2) returning id, slug, plan, credits_balance`,
        [`Workspace ${workspace}`, workspace],
        wsId,
      );
      ws = ins[0];
    }

    // Grava evento de cadastro (best-effort; não derruba o login).
    await query(
      `insert into events (workspace_id, name, props) values ($1, $2, $3) on conflict do nothing`,
      [ws.id, "auth:login", JSON.stringify({ workspace: workspace ?? "ws_demo" })],
    ).catch(() => {});

    // Cookie 'ws' com o uuid (assinado quando AUTH_SECRET existe).
    const jar = await cookies();
    jar.set(WS_COOKIE, signWs(ws.id), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30, secure: process.env.NODE_ENV === "production" });

    return NextResponse.json({
      ok: true,
      redirect: "/estudio",
      workspace: { id: ws.id, slug: ws.slug, plan: ws.plan, credits_balance: ws.credits_balance },
      mode: "cookie",
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
