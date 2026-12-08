"use client";

import Link from "next/link";
import { useState } from "react";
import { TEMPLATES } from "@/lib/templates-data";

type Resultado = { beneficios: string[]; template: string; url: string };

const FRASE: Record<"claude" | "chatgpt", string> = {
  claude: "Crie anúncios de alta performance a partir do Claude",
  chatgpt: "Crie anúncios de alta performance a partir do ChatGPT",
};

const BOTAO: Record<"claude" | "chatgpt", string> = {
  claude: "Adicionar ao Claude ↗",
  chatgpt: "Adicionar ao ChatGPT ↗",
};

export default function AnalyzerPanel() {
  const [assistente, setAssistente] = useState<"claude" | "chatgpt">("claude");
  const [url, setUrl] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  async function analisar(e: React.FormEvent) {
    e.preventDefault();
    const limpo = url.trim();
    if (!limpo) return;
    setCarregando(true);
    setErro(null);
    setResultado(null);
    try {
      const r = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: limpo }),
      });
      if (!r.ok) throw new Error();
      const dados = await r.json();
      setResultado({
        beneficios: dados.benefits ?? dados.beneficios ?? [],
        template: TEMPLATES[0].slug,
        url: limpo,
      });
    } catch {
      setErro("Não deu para analisar esse site. Confira a URL e tente de novo.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[766px] rounded-panel border border-panel bg-surface p-3 sm:p-4">
      {/* Linha 1: toggle do assistente + CTA */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-full border border-line bg-surface-2 p-0.5">
          {(["claude", "chatgpt"] as const).map((op) => (
            <button
              key={op}
              type="button"
              onClick={() => setAssistente(op)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                assistente === op
                  ? "bg-panel text-text"
                  : "text-muted hover:text-text"
              }`}
            >
              {op === "claude" ? "Claude" : "ChatGPT"}
            </button>
          ))}
        </div>
        <p className="min-w-0 flex-1 truncate text-xs text-muted">{FRASE[assistente]}</p>
        <button
          type="button"
          className="shrink-0 rounded-btn bg-white px-3 py-1.5 text-xs font-semibold text-bg transition-opacity hover:opacity-85"
        >
          {BOTAO[assistente]}
        </button>
      </div>

      {/* Linha 2: globo + input + analisar */}
      <form onSubmit={analisar} className="mt-2 flex items-center gap-2">
        <span aria-hidden className="pl-1 text-muted">
          🌐
        </span>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="suaempresa.com.br"
          className="min-w-0 flex-1 bg-transparent py-2 text-sm text-text placeholder:text-muted focus:outline-none"
        />
        <button
          type="submit"
          disabled={carregando}
          className="shrink-0 rounded-btn bg-white px-3.5 py-2 text-sm font-semibold text-bg transition-opacity hover:opacity-85 disabled:opacity-60"
        >
          {carregando ? "Analisando…" : "Analisar meu site →"}
        </button>
      </form>

      {carregando && <p className="mt-3 text-sm text-muted">Analisando seu site…</p>}
      {erro && <p className="mt-3 text-sm text-muted">{erro}</p>}
      {resultado && (
        <div className="mt-3">
          <ul className="list-inside list-disc space-y-1 text-sm text-text">
            {resultado.beneficios.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <Link
            href={`/estudio?template=${resultado.template}&url=${encodeURIComponent(
              (resultado.url ?? "").startsWith("http") ? (resultado.url ?? "") : `https://${resultado.url ?? ""}`,
            )}`}
            className="mt-2 inline-block text-sm font-medium text-accent hover:underline"
          >
            Abrir no estúdio →
          </Link>
        </div>
      )}
    </div>
  );
}