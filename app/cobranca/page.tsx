// Cobrança: planos, saldo, top-up
"use client";

import { useEffect, useState } from "react";
import { COPY } from "@/lib/copy";

type Me = { ok: boolean; workspace?: { workspace_id: string; credits: number; plan: string }; error?: string };

const PACKS = [
  { nome: "Starter", credits: 10, preco: "R$ 197" },
  { nome: "Pro", credits: 30, preco: "R$ 497" },
  { nome: "Scale", credits: 100, preco: "R$ 1.297" },
  { nome: "Agência", credits: 300, preco: "R$ 2.997" },
];

const CHECKOUT_ATIVO = process.env.NEXT_PUBLIC_CHECKOUT_ENABLED === "1";

export default function CobrancaPage() {
  const [saldo, setSaldo] = useState<number | null>(null);
  const [plano, setPlano] = useState("free");
  const [aviso, setAviso] = useState("");
  const [loading, setLoading] = useState<number | null>(null);

  const refresh = async () => {
    try {
      const r = await fetch("/api/me", { cache: "no-store" });
      const d = (await r.json()) as Me;
      if (d.ok && d.workspace) { setSaldo(d.workspace.credits); setPlano(d.workspace.plan); }
      else { setSaldo(2); setPlano("free"); }
    } catch { setSaldo(2); setPlano("free"); }
  };

  useEffect(() => { void refresh(); }, []);

  const comprar = async (credits: number) => {
    setAviso(""); setLoading(credits);
    try {
      const r = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ credits }) });
      const d = await r.json() as { url?: string; error?: string };
      if (!r.ok || !d.url) { setAviso(d.error || "Pagamento indisponível."); return; }
      window.location.href = d.url;
    } catch { setAviso("Erro ao iniciar checkout."); }
    finally { setLoading(null); }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-8">
      <h1 className="font-display font-medium text-[34px] md:text-[52px] leading-[1.1] tracking-tight">Cobrança</h1>
      <p className="text-sm text-muted -mt-6">{COPY.plansIntro}</p>
      {!CHECKOUT_ATIVO && (
        <p className="rounded-md border border-line bg-surface-2 px-4 py-3 text-sm text-text">
          Compras de créditos em breve. Estamos finalizando a conta por usuário.
        </p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="rounded-xl border border-line p-6 bg-surface">
          <div className="text-xs text-muted uppercase tracking-wider">Plano</div>
          <div className="font-display text-2xl text-text">{plano}</div>
        </div>
        <div className="rounded-xl border border-line p-6 bg-surface">
          <div className="text-xs text-muted uppercase tracking-wider">Saldo</div>
          <div className="font-display text-2xl text-text">{saldo === null ? "…" : `${saldo} crédito(s)`}</div>
        </div>
        <div className="rounded-xl border border-accent p-6 bg-accent/5">
          <div className="text-xs text-muted uppercase tracking-wider text-accent">Status</div>
          <div className="mt-2 text-sm text-muted">{aviso || "Escolha um pacote abaixo para comprar créditos."}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {PACKS.map((p) => (
          <div key={p.nome} className="rounded-xl border border-line p-5 bg-surface hover:border-accent/50 transition">
            <div className="font-display font-semibold text-lg">{p.nome}</div>
            <div className="mt-1 text-text font-mono text-lg">{p.preco}</div>
            <div className="mt-2 text-xs text-muted">{p.credits} créditos</div>
            <button disabled={loading !== null || !CHECKOUT_ATIVO} onClick={() => comprar(p.credits)} className="mt-4 w-full btn-accent py-2 rounded-md text-sm font-medium disabled:opacity-50">
              {loading === p.credits ? "Abrindo..." : "Comprar"}
            </button>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted">Pagamento por Stripe. Cartão, Pix e boleto.</p>
    </div>
  );
}
