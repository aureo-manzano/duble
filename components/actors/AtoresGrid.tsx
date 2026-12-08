"use client";

import { useMemo, useState } from "react";
import ActorCard from "@/components/actors/ActorCard";
import { ACTORS } from "@/lib/actors-data";
import type { Ator } from "@/lib/types";

const REGIOES = ["Todas", ...new Set(ACTORS.map((a) => a.regiao))] as const;

export default function AtoresGrid() {
  const [regiao, setRegiao] = useState<string>("Todas");
  const [genero, setGenero] = useState<"Todos" | "F" | "M">("Todos");

  const lista = useMemo(
    () =>
      ACTORS.filter((a) => {
        if (regiao !== "Todas" && a.regiao !== regiao) return false;
        if (genero !== "Todos" && a.genero !== genero) return false;
        return true;
      }),
    [regiao, genero],
  );

  return (
    <div>
      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted">Região:</span>
        {REGIOES.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRegiao(r)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              regiao === r
                ? "border-accent bg-accent text-white"
                : "border-line bg-surface-2 text-muted hover:text-text"
            }`}
          >
            {r}
          </button>
        ))}
        <span className="ml-2 text-xs text-muted">Gênero:</span>
        {(["Todos", "F", "M"] as const).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGenero(g)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              genero === g
                ? "border-accent bg-accent text-white"
                : "border-line bg-surface-2 text-muted hover:text-text"
            }`}
          >
            {g === "Todos" ? "Todos" : g === "F" ? "Feminino" : "Masculino"}
          </button>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {lista.map((a: Ator) => (
          <ActorCard key={a.id} ator={a} />
        ))}
      </div>

      {lista.length === 0 && (
        <p className="mt-10 text-sm text-muted">
          Nenhum ator com esses filtros. Tente outra combinação.
        </p>
      )}
    </div>
  );
}