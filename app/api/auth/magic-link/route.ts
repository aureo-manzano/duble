// POST /api/auth/magic-link {email} — envia link de login por e-mail.
// Resposta sempre 200 {ok:true} para não revelar se o e-mail existe.
// Limite: máx. 5 pedidos por e-mail por hora (conta linhas em login_tokens).
export const runtime = "nodejs";
export const maxDuration = 15;

import { randomBytes, createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { sendMail } from "@/lib/mailer";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { email?: string };
    const email = (body.email ?? "").trim().toLowerCase();
    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json({ error: "E-mail inválido." }, { status: 400 });
    }

    const pool = getPool();
    if (pool) {
      // Rate limit: 5 pedidos por e-mail por hora. Tokens expiram em 15 min,
      // então contar os últimos 60 min conta pedidos, não usos.
      const { rows } = await pool.query<{ n: string }>(
        `select count(*)::text as n from login_tokens where email = $1 and expires_at > now() - interval '1 hour'`,
        [email],
      );
      if (Number(rows[0]?.n ?? 0) >= 5) {
        return NextResponse.json({ ok: true, throttled: true });
      }
    }

    const token = randomBytes(32).toString("hex");
    const hash = createHash("sha256").update(token).digest("hex");
    if (pool) {
      await pool.query(
        `insert into login_tokens (token_hash, email, expires_at) values ($1, $2, now() + interval '15 minutes')`,
        [hash, email],
      );
    }

    const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const link = `${base.replace(/\/$/, "")}/api/auth/verify?token=${token}`;

    try {
      await sendMail(email, "Seu link de acesso ao Orkestrion", link);
    } catch (e) {
      // Sem RESEND_API_KEY em produção → 503; em dev o link vai pro console.
      const msg = e instanceof Error ? e.message : String(e);
      if (msg === "E-mail não configurado.") {
        return NextResponse.json({ error: "E-mail não configurado." }, { status: 503 });
      }
      return NextResponse.json({ error: msg }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
