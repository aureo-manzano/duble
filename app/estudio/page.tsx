// Estúdio principal — cliente. Consome /api/actors, /api/videos.
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TEMPLATES } from "@/lib/templates-data";

export default function EstudioPage() {
  const [atores, setAtores] = useState<any[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [produto, setProduto] = useState({ nome: "", url: "", beneficios: [] as string[], preco: null as number | null });
  const [template, setTemplate] = useState<{ slug: string; nome: string; dur: number } | null>(null);
  const [ator, setAtor] = useState<any>(null);
  const [hooks, setHooks] = useState<any[]>([]);
  const [roteiro, setRoteiro] = useState("");
  const [gerado, setGerado] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const [erro, setErro] = useState("");
  const [formatos, setFormatos] = useState<string[]>(["9x16"]);
  const [duracao, setDuracao] = useState(20);
  const [hookEscolhido, setHookEscolhido] = useState("");

  useEffect(() => {
    fetch("/api/actors").then((r) => r.json()).then((d) => setAtores(d.atores || []));
    const t = new URLSearchParams(window.location.search).get("template");
    const h = new URLSearchParams(window.location.search).get("hook");
    const u = new URLSearchParams(window.location.search).get("url");
    if (t) {
      const tp = TEMPLATES.find((x) => x.slug === t);
      if (tp) setTemplate({ slug: tp.slug, nome: tp.nome, dur: tp.dur });
      setDuracao(tp?.dur || 20);
    }
    if (h) setHookEscolhido(h);
    if (u) setProduto({ ...produto, url: u });
  }, []);

  const setBeneficio = (i: number, v: string) => {
    const nb = [...produto.beneficios]; nb[i] = v; setProduto({ ...produto, beneficios: nb });
  };
  const remBeneficio = (i: number) => {
    const nb = [...produto.beneficios]; nb.splice(i, 1); setProduto({ ...produto, beneficios: nb });
  };
  const addBeneficio = () => setProduto({ ...produto, beneficios: [...produto.beneficios, ""] });

  const analisarSite = async () => {
    setMsg(""); setErro("");
    try {
      const r = await fetch("/api/analyze", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: produto.url }) });
      const d = await r.json();
      setProduto({ nome: d.name || produto.nome, url: produto.url, beneficios: d.benefits || [], preco: d.price_brl });
      setMsg(`Análise pronta: ${d.benefits?.length ?? 0} benefícios extraídos.`);
    } catch (e: any) { setErro("Falha ao analisar o site."); }
  };

  const gerarHooks = async () => {
    setMsg(""); setErro("");
    try {
      const r = await fetch("/api/scripts/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: null, framework: template?.slug || "demo", actorId: ator?.id, n: 3 }) });
      const d = await r.json();
      setHooks(d.scripts || []);
    } catch (e: any) { setErro("Falha ao gerar ganchos."); }
  };

  const gerarVideo = async () => {
    if (!template) { setErro("Escolha um template."); return; }
    if (!ator) { setErro("Escolha um ator."); return; }
    setCarregando(true); setMsg(""); setErro("");
    try {
      const payload: any = { template: template.slug, actorId: ator.id, produto, hook: hookEscolhido || roteiro, roteiro: roteiro || undefined, formatos, duracao };
      const r = await fetch("/api/videos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const d = await r.json();
      if (d.error) { setErro(d.error); setCarregando(false); return; }
      setGerado(d.ids || []);
      setMsg("Vídeo(s) enviados para a fila.");
      setTimeout(() => { window.location.href = "/fila"; }, 800);
    } catch (e: any) { setErro("Falha ao gerar vídeo."); } finally { setCarregando(false); }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-8">
      <div className="flex flex-col lg:flex-row lg:gap-6">
        <div className="lg:w-1/3 space-y-6">
          <div className="rounded-xl border border-line p-5 bg-surface space-y-4">
            <div className="font-display font-semibold text-lg">Produto</div>
            <input
              className="w-full py-2 px-3 rounded border border-line bg-black/30 text-text focus:outline-none focus:ring-1 focus:ring-accent"
              placeholder="URL do produto (ex: minha-loja.com.br/produto)"
              value={produto.url} onChange={(e) => setProduto({ ...produto, url: e.target.value })}
            />
            <button onClick={analisarSite} disabled={!produto.url} className="w-full py-2.5 rounded-xl border border-line bg-surface text-sm hover:bg-accent/50 disabled:opacity-50">Analisar site</button>
            <div className="space-y-2">
              <label className="text-xs text-muted uppercase tracking-wider">Benefícios</label>
              {produto.beneficios.map((b, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input className="rounded border border-line bg-black/30 text-text py-1 px-2 flex-1 focus:outline-none focus:ring-1 focus:ring-accent" value={b} onChange={(e) => setBeneficio(i, e.target.value)} />
                  <button onClick={() => remBeneficio(i)} className="text-red-400/60 hover:text-red-400">×</button>
                </div>
              ))}
              <button onClick={addBeneficio} className="py-1.5 rounded border border-line bg-black/30 text-xs hover:bg-accent/30">+ adicionar benefício</button>
            </div>
            {produto.preco != null && <div className="text-xs text-muted">Preço: R$ {produto.preco}</div>}
            {msg && <div className="text-xs text-accent">{msg}</div>}
            {erro && <div className="text-xs text-red-400">{erro}</div>}
          </div>

          <div className="rounded-xl border border-line p-5 bg-surface space-y-4">
            <div className="font-display font-semibold text-lg">Template</div>
            <div className="grid grid-cols-2 gap-3">
              {TEMPLATES.map((t) => (
                <button
                  key={t.slug}
                  onClick={() => { setTemplate({ slug: t.slug, nome: t.nome, dur: t.dur }); setDuracao(t.dur); }}
                  className={`rounded-xl border p-3 text-left text-xs leading-tight hover:border-accent/50 transition ${template?.slug === t.slug ? "border-accent bg-accent/10" : "border-transparent"}`}
                >
                  <div className="font-medium text-text">{t.nome}</div>
                  <div className="text-[10px] text-muted">{t.dur}s · {t.categoria}</div>
                  <div className="text-[10px] text-muted/60 mt-1">{t.quandoUsar}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-6">
          <div className="rounded-xl border border-line p-5 bg-surface space-y-4">
            <div className="font-display font-semibold text-lg">Ator</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
              {atores.map((a) => (
                <button
                  key={a.id}
                  onClick={() => setAtor(a)}
                  className={`rounded-lg border p-3 text-center hover:border-accent/50 transition ${ator?.id === a.id ? "border-accent bg-accent/10" : "border-transparent"}`}
                >
                  <img src={a.img} alt={a.nome} className="w-12 h-12 rounded-full object-cover mx-auto mb-2 border border-line" />
                  <div className="text-xs font-medium text-text">{a.nome}</div>
                  <div className="text-[10px] text-muted">{a.regiao}</div>
                  {a.premium && <span className="mt-1 inline-block px-1.5 py-0.5 rounded text-[10px] font-medium bg-accent/10 text-accent border border-accent/30">Premium</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-line p-5 bg-surface space-y-4">
            <div className="font-display font-semibold text-lg">Roteiro e gancho</div>
            {hooks.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs text-muted uppercase tracking-wider">Ganchos sugeridos</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {hooks.map((h) => (
                    <button
                      key={h.id}
                      onClick={() => { setHookEscolhido(h.hook_text); setRoteiro(h.why_it_works || ""); }}
                      className={`text-left rounded border p-2 text-xs leading-relaxed hover:border-accent/50 transition ${hookEscolhido === h.hook_text ? "border-accent bg-accent/10" : "border-transparent"}`}
                    >
                      <div className="font-medium text-text">{h.hook_text}</div>
                      <div className="text-[10px] text-muted/70">{h.angle}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="flex items-center gap-2">
              <label className="text-xs text-muted uppercase tracking-wider">Gancho</label>
              <button onClick={gerarHooks} className="ml-auto px-2 py-1 rounded border border-line bg-black/30 text-xs text-accent hover:bg-accent/10">Gerar ganchos</button>
            </div>
            <input
              className="w-full py-2 px-3 rounded border border-line bg-black/30 text-text focus:outline-none focus:ring-1 focus:ring-accent"
              placeholder="Cole ou escreva o gancho aqui…"
              value={hookEscolhido} onChange={(e) => setHookEscolhido(e.target.value)}
            />
            <textarea
              className="w-full min-h-[120px] py-2 px-3 rounded border border-line bg-black/30 text-text focus:outline-none focus:ring-1 focus:ring-accent"
              placeholder="Roteiro completo (opcional — se vazio, o Mark escreve)…"
              value={roteiro} onChange={(e) => setRoteiro(e.target.value)}
            />
          </div>

          <div className="rounded-xl border border-line p-5 bg-surface space-y-4">
            <div className="font-display font-semibold text-lg">Formato e duração</div>
            <div className="flex gap-3">
              {["9x16", "4x5", "1x1"].map((f) => (
                <button key={f} onClick={() => setFormatos([f])} className={`flex-1 py-2 rounded-xl border text-xs ${formatos.includes(f) ? "border-accent bg-accent/10 text-text" : "border-transparent text-muted"}`}>{f}</button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted">Duração (s)</span>
              <input type="number" className="w-20 py-1.5 rounded border border-line bg-black/30 text-text focus:outline-none focus:ring-1 focus:ring-accent" value={duracao} onChange={(e) => setDuracao(Number(e.target.value) || 20)} />
            </div>
          </div>
        </div>

        <div className="lg:w-1/3 space-y-6">
          <div className="rounded-xl border border-line p-5 bg-surface space-y-4">
            <div className="font-display font-semibold text-lg">Resumo</div>
            <div className="text-sm text-muted">Template: <strong className="text-text">{template ? template.nome : "—"}</strong></div>
            <div className="text-sm text-muted">Ator: <strong className="text-text">{ator ? ator.nome : "—"}</strong> {ator ? `(${ator.regiao})` : ""}</div>
            <div className="text-sm text-muted">Formato: <span className="text-text">{formatos.join(", ")}</span> · Duração: <span className="text-text">{duracao}s</span></div>
            <div className="text-sm text-muted">Custo: <span className="font-mono text-text">{formatos.length} crédito(s)</span></div>
          </div>
          <div className="rounded-xl border border-accent p-5 bg-accent/5 text-accent/90 space-y-2">
            <div className="font-display font-semibold">Gerar vídeo</div>
            <div className="text-sm">O Mark escreve o roteiro, locuta e monta o vídeo automaticamente.</div>
          </div>
          <button
            onClick={gerarVideo}
            disabled={carregando || !template || !ator}
            className="w-full btn-accent py-3.5 rounded-xl text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {carregando ? "Gerando…" : "Gerar vídeo"}
          </button>
          {gerado.length > 0 && (
            <div className="rounded-xl border border-line p-4 bg-black/30 space-y-2">
              <div className="text-xs font-medium text-text">Vídeo(s) criado(s)</div>
              {gerado.map((id) => (
                <div key={id} className="flex items-center justify-between text-xs text-muted">
                  <span>{id.slice(0, 8)}…</span>
                  <Link href={`/video/${id}`} className="text-accent underline underline-offset-2">Abrir →</Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
