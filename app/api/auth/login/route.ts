// POST /api/auth/login — cadastro/onboarding simulado. Cria cookie 'ws' com uuid do workspace ws_demo.
export const runtime = "nodejs";
export const maxDuration = 15;

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { resolveWsId } from "@/lib/resolveWs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { nome, email, workspace = "ws_demo" } = body as { nome?: string; email?: string; workspace?: string };

    // Resolve/garante o workspace demo (slug ws_demo → uuid).
    const wsId = await resolveWsId(workspace);

    // Garante que o workspace existe (seed já cria; caso contrário, cria um mínimo).
    const { rows } = await query<{ id: string; slug: string; plan: string; credits_balance: number }>(
      `select id, slug, plan, credits_balance from workspaces where slug = $1`,
      [workspace],
    );
    let ws = rows[0];
    if (!ws) {
      const { rows: ins } = await query<{ id: string }>(
        `insert into workspaces (name, slug, plan, credits_balance) values ($1, $2, 'free', 2) returning id`,
        [`Workspace ${workspace}`, workspace],
      );
      ws = { id: ins[0].id, slug: workspace, plan: "free", credits_balance: 2 };
    }

    // Grava evento de cadastro.
    await query(
      `insert into events (workspace_id, name, props) values ($1, $2, $3)`,
      [ws.id, "auth:login", JSON.stringify({ nome, email, workspace })],
    );

    // Define cookie 'ws' com o slug (resolveWsId converte para uuid internamente).
    const jar = await cookies();
    jar.set("ws", ws.slug, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });

    return NextResponse.json({
      ok: true,
      workspace: { id: ws.id, slug: ws.slug, plan: ws.plan, credits_balance: ws.credits_balance },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
