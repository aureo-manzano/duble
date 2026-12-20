// POST /api/checkout — cria sessão de checkout Stripe (cartão). Sem chave, 503.
export const runtime = "nodejs";
export const maxDuration = 15;

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyWs, WS_COOKIE } from "@/lib/auth-sign";
import { env } from "@/lib/config";
import { resolveWsId } from "@/lib/resolveWs";

const PACKS: Record<number, { amountCents: number; name: string }> = {
  10: { amountCents: 19700, name: "Starter 10 créditos" },
  30: { amountCents: 49700, name: "Pro 30 créditos" },
  100: { amountCents: 129700, name: "Scale 100 créditos" },
  300: { amountCents: 299700, name: "Agência 300 créditos" },
};

export async function POST(req: Request) {
  try {
    // Compras desligadas até existir conta por usuário (ver /cobranca).
    const checkoutOn =
      process.env.CHECKOUT_ENABLED === "1" || process.env.NEXT_PUBLIC_CHECKOUT_ENABLED === "1";
    if (!checkoutOn) {
      return NextResponse.json({ error: "Compras em breve." }, { status: 503 });
    }
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json({ error: "Pagamento não configurado. Defina STRIPE_SECRET_KEY." }, { status: 503 });
    }
    const body = await req.json().catch(() => ({} as { pack?: number; credits?: number }));
    const credits = Number((body as { pack?: number; credits?: number }).credits ?? (body as { pack?: number }).pack ?? 10);
    const pack = PACKS[credits];
    if (!pack) return NextResponse.json({ error: "Pacote inválido. Use 10,30,100,300." }, { status: 400 });

    const jar = await cookies();
    const ws = verifyWs(jar.get(WS_COOKIE)?.value) || "ws_demo";
    const wsId = await resolveWsId(ws);
    const origin = new URL(req.url).origin;

    const params = new URLSearchParams();
    params.set("mode", "payment");
    params.set("success_url", `${origin}/cobranca?ok=1&credits=${credits}`);
    params.set("cancel_url", `${origin}/cobranca?cancel=1`);
    params.set("line_items[0][price_data][currency]", "brl");
    params.set("line_items[0][price_data][product_data][name]", pack.name);
    params.set("line_items[0][price_data][unit_amount]", String(pack.amountCents));
    params.set("line_items[0][quantity]", "1");
    params.set("metadata[workspace_id]", wsId);
    params.set("metadata[credits]", String(credits));
    params.set("client_reference_id", wsId);

    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });
    const data = await res.json() as { url?: string; id?: string; error?: { message?: string } };
    if (!res.ok || !data.url) {
      return NextResponse.json({ error: data.error?.message || "Falha ao criar checkout." }, { status: 502 });
    }
    return NextResponse.json({ url: data.url, id: data.id });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
