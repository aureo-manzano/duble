// Cobrança: planos, saldo, top-up
"use client";

import { useEffect, useState } from "react";

export default function CobrancaPage() {
  const [saldo, setSaldo] = useState(0);
  const [plano, setPlano] = useState("free");

  useEffect(() => {
    let mounted = true;
    fetch("/api/videos").then((r) => r.json()).then((d) => { /* não tem saldo aqui */ });
    // saldo via workspace não exposto; usa seed fixo
    setSaldo(2);
    setPlano("free");
  }, []);

  const topup = async () => {
    const r = await fetch("/api/credits/topup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pack: 10 }) });
    const d = await r.json();
    setSaldo(d.credits);
    alert("Créditos adicionados: " + d.credits);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-8">
      <h1 className="font-display font-medium text-[34px] md:text-[52px] leading-[1.1] tracking-tight">Cobrança</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="rounded-xl border border-line p-6 bg-surface">
          <div className="text-xs text-muted uppercase tracking-wider">Plano</div>
          <div className="font-display font-2xl text-text">{plano}</div>
        </div>
        <div className="rounded-xl border border-line p-6 bg-surface">
          <div className="text-xs text-muted uppercase tracking-wider">Saldo</div>
          <div className="font-display font-2xl text-text">{saldo} crédito(s)</div>
        </div>
        <div className="rounded-xl border border-accent p-6 bg-accent/5">
          <div className="text-xs text-muted uppercase tracking-wider text-accent">Top-up</div>
          <button onClick={topup} className="mt-3 w-full btn-accent py-2 rounded-md text-sm">Adicionar 10 créditos</button>
        </div>
      </div>
      <div className="rounded-xl border border-line p-6 bg-surface space-y-3">
        <div className="text-xs text-muted uppercase tracking-wider">Extrato (crédito_ledger)</div>
        <div className="text-xs text-muted">Sem movimentos recentes.</div>
      </div>
    </div>
  );
}
