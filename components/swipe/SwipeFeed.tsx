"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const NICHOS = [
  "Todos",
  "E-commerce",
  "Saúde e beleza",
  "Educação",
  "Imobiliárias",
  "SaaS",
] as const;

type Item = {
  hook: string;
  framework: string;
  roas: string;
};

// shape tolerante: /api/swipe pode devolver {ganchos|items|data} com campos variáveis
type Resposta = {
  ganchos?: Item[];
  items?: Item[];
  data?: Item[];
};

const FEED: Record<string, Item[]> = {
  "Saúde e beleza": [
    { hook: "Ninguém te conta isso sobre o seu sono…", framework: "Segredo revelado", roas: "4,2x" },
    { hook: "Testei por 30 dias e olha no que deu.", framework: "Antes e depois", roas: "3,8x" },
    { hook: "Comprei o produto mais falado da internet.", framework: "Review honesto", roas: "5,1x" },
  ],
  "E-commerce": [
    { hook: "Se você faz isso no guarda-roupa, assista.", framework: "Chamada direta", roas: "3,4x" },
    { hook: "O que a indústria do varejo não quer que você saiba.", framework: "Contraste", roas: "4,6x" },
    { hook: "Esse é o item que esgotou toda semana.", framework: "Prova social", roas: "2,9x" },
  ],
  Educação: [
    { hook: "Eu aprendi isso do jeito errado por 5 anos.", framework: "História pessoal", roas: "3,1x" },
    { hook: "3 sinais de que seu currículo tá te custando caro.", framework: "Lista", roas: "2,7x" },
  ],
  Imobiliárias: [
    { hook: "O erro que todo comprador comete na primeira visita.", framework: "Mito x verdade", roas: "3,9x" },
    { hook: "Tour por um apartamento que caberia no seu orçamento.", framework: "Tour", roas: "2,4x" },
  ],
  SaaS: [
    { hook: "Seu time perde 4 horas por semana com isso.", framework: "Dor específica", roas: "4,4x" },
    { hook: "Migramos tudo num fim de semana. Sem downtime.", framework: "Case", roas: "3,6x" },
  ],
};

// Nicho genérico = mostra tudo, como no feed público do site.
FEED["Todos"] = Object.values(FEED).flat();

export default function SwipeFeed() {
  const [nicho, setNicho] = useState<string>("Todos");
  const [remoto, setRemoto] = useState<Item[] | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [falhou, setFalhou] = useState(false);

  // Busca no servidor quando o nicho muda; mantém os ganchos locais como fallback.
  useEffect(() => {
    if (nicho === "Todos") {
      setRemoto(null);
      return;
    }
    let ativo = true;
    setCarregando(true);
    setFalhou(false);
    fetch(`/api/swipe?niche=${encodeURIComponent(nicho)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((dados: Resposta) => {
        if (!ativo) return;
        const lista = dados.ganchos ?? dados.items ?? dados.data ?? [];
        setRemoto(lista.length > 0 ? lista : null);
      })
      .catch(() => {
        if (ativo) setFalhou(true);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [nicho]);

  const itens = remoto ?? FEED[nicho] ?? FEED["Todos"];

  return (
    <div>
      {/* Filtro de nicho */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted">Nicho:</span>
        {NICHOS.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setNicho(n)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              nicho === n
                ? "border-accent bg-accent text-white"
                : "border-line bg-surface-2 text-muted hover:text-text"
            }`}
          >
            {n}
          </button>
        ))}
      </div>

      {/* Feed de ganchos */}
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
        {itens.map((item) => (
          <div key={item.hook} className="glass flex flex-col gap-3 p-5">
            <p className="text-base font-medium text-text">“{item.hook}”</p>
            <div className="flex flex-wrap gap-2 text-xs text-muted">
              <span className="rounded-full border border-line bg-surface-2 px-2.5 py-1">
                {item.framework}
              </span>
              <span className="rounded-full border border-line bg-surface-2 px-2.5 py-1">
                ROAS {Number(item.roas).toFixed(1).replace(".", ",")}x
              </span>
            </div>
            <Link
              href={`/estudio?hook=${encodeURIComponent(item.hook)}`}
              className="mt-1 self-start rounded-full border border-line px-4 py-1.5 text-xs font-medium text-text transition-colors hover:bg-surface-2"
            >
              Usar este gancho →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}