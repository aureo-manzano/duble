"use client";

import { useMemo, useState } from "react";
import TemplateCard from "@/components/home/TemplateCard";
import { CATEGORIAS, TEMPLATES } from "@/lib/templates-data";
import { COPY } from "@/lib/copy";
import type { CategoriaTemplate } from "@/lib/types";

const DURACOES = [
  { valor: "todas", rotulo: "Todas as durações" },
  { valor: "ate-15", rotulo: "Até 15s" },
  { valor: "15-30", rotulo: "15–30s" },
  { valor: "30+", rotulo: "30s ou mais" },
] as const;

export default function TemplatesPageClient() {
  const [categoria, setCategoria] = useState<"Todas" | CategoriaTemplate>("Todas");
  const [duracao, setDuracao] = useState<(typeof DURACOES)[number]["valor"]>("todas");

  const lista = useMemo(() => {
    return TEMPLATES.filter((t) => {
      if (categoria !== "Todas" && t.categoria !== categoria) return false;
      if (duracao === "ate-15") return t.dur <= 15;
      if (duracao === "15-30") return t.dur > 15 && t.dur <= 30;
      if (duracao === "30+") return t.dur > 30;
      return true;
    });
  }, [categoria, duracao]);

  return (
    <div className="mx-auto w-full max-w-container px-4 py-10 sm:px-8">
      <h1 className="font-heading text-[34px] text-text md:text-[42px]">
        Catálogo de templates
      </h1>
      <p className="mt-2 text-sm text-muted">
        {TEMPLATES.length} templates em formato vertical, prontos para virar anúncio.
      </p>

      {/* Filtros */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {(["Todas", ...CATEGORIAS] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategoria(c)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              categoria === c
                ? "border-accent bg-accent text-white"
                : "border-line bg-surface-2 text-muted hover:text-text"
            }`}
          >
            {c}
          </button>
        ))}
        <select
          value={duracao}
          onChange={(e) => setDuracao(e.target.value as typeof duracao)}
          className="rounded-full border border-line bg-surface-2 px-3 py-1.5 text-xs text-text focus:outline-none"
        >
          {DURACOES.map((d) => (
            <option key={d.valor} value={d.valor}>
              {d.rotulo}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-8 flex flex-wrap gap-x-4 gap-y-8">
        {lista.map((t) => (
          <TemplateCard key={t.slug} template={t} />
        ))}
      </div>

      {lista.length === 0 && (
        <div className="mt-10">
          <p className="text-sm text-text">{COPY.emptyState.title}</p>
          <p className="mt-1 text-sm text-muted">{COPY.emptyState.body}</p>
        </div>
      )}
    </div>
  );
}