import type { Ator } from "@/lib/types";

export default function ActorCard({ ator }: { ator: Ator }) {
  return (
    <div className="group overflow-hidden rounded-card bg-surface-2 ring-1 ring-inset ring-white/10">
      <div className="relative">
        {/* Retrato do ator em preview: mesmo vídeo do catálogo, muted/loop. */}
        <video
          muted
          loop
          playsInline
          autoPlay
          preload="none"
          poster={ator.img}
          className="aspect-[0.5625/1] w-full object-cover"
        >
          <source src="/templates/one-person-skit.mp4" type="video/mp4" />
        </video>
        <FavoritarButton atorId={ator.id} />
        {ator.premium && (
          <span className="absolute left-2 top-2 rounded-md bg-black/35 px-1.5 py-0.5 text-xs font-medium text-white backdrop-blur">
            Premium
          </span>
        )}
      </div>
      <div className="p-3">
        <p className="text-sm font-medium text-text">{ator.nome}</p>
        <p className="text-xs text-muted">
          {ator.regiao} · {ator.idade} anos
        </p>
      </div>
    </div>
  );
}

// Coração de favoritar: estado local por card, sem persistência nesta fase.
function FavoritarButton({ atorId }: { atorId: string }) {
  const { ativo, toggle } = useStateLocal(atorId);
  return (
    <button
      type="button"
      aria-label={ativo ? "Remover dos favoritos" : "Favoritar ator"}
      onClick={toggle}
      className={`absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-sm backdrop-blur transition-colors ${
        ativo ? "text-accent" : "text-white/80 hover:text-white"
      }`}
    >
      {ativo ? "♥" : "♡"}
    </button>
  );
}

import { useCallback, useState } from "react";

function useStateLocal(_id: string) {
  const [ativo, setAtivo] = useState(false);
  const toggle = useCallback(() => setAtivo((v) => !v), []);
  return { ativo, toggle };
}