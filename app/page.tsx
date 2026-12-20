// Home pública do Orkestrion
import Link from "next/link";
import { TEMPLATES } from "@/lib/templates-data";
import { COPY } from "@/lib/copy";

const chips = ["Kling 4.0", "ElevenLabs v4", "Carrossel TikTok", "Anúncios cantados", "GPT Image 2.5", "Estúdio de animação"];

export default function Home() {
  return (
    <div className="min-h-screen bg-bg text-text selection:bg-accent/30">
      <nav className="fixed top-0 left-0 w-full border-b border-line bg-bg/80 backdrop-blur z-40">
        <div className="max-w-1240 mx-auto px-4 h-12 flex items-center justify-between">
          <div className="font-display font-semibold tracking-tighter text-lg">{COPY.brand}</div>
          <div className="flex items-center gap-3">
            <a href="/cobranca" className="text-muted text-sm hover:text-text">Entrar</a>
            <a href="/cobranca" className="btn-accent px-3 py-1.5 rounded-md text-sm font-medium">{COPY.cta.primary}</a>
          </div>
        </div>
      </nav>

      <main className="pt-16 pb-24 px-4">
        <div className="max-w-1240 mx-auto text-center">
          <h1 className="font-heading font-medium text-[34px] md:text-[52px] leading-[1.1] tracking-tight md:bg-gradient-to-b md:from-text md:from-40% md:to-text/55 md:bg-clip-text md:text-transparent">
            {COPY.hero.h1}
          </h1>
          <p className="mt-4 text-muted text-sm md:text-base max-w-2xl mx-auto">
            {COPY.hero.sub}
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <div className="relative w-full sm:w-96 max-w-xs">
              <input
                id="analyzeUrl"
                placeholder="suaempresa.com.br"
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-line bg-surface text-text focus:outline-none focus:ring-1 focus:ring-accent"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">🌐</span>
            </div>
            <button id="analyzeBtn"
              className="btn-accent px-5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap"
            >
              {COPY.cta.analyze} →
            </button>
          </div>
          <p id="analyzeMsg" className="mt-4 text-sm text-muted min-h-[1.2rem]"></p>
          <p id="analyzeRes" className="mt-2 text-sm text-text font-medium max-w-md mx-auto"></p>

          <div className="mt-16 flex items-center gap-2 overflow-hidden px-6 md:px-0 animate-[marquee_20s_linear_infinite]" style={{ animationPlayState: "running" }}>
            {chips.map((c) => (
              <span key={c} className="flex-shrink-0 px-3 py-1.5 rounded-full border border-line bg-surface-2 text-xs text-muted whitespace-nowrap">{c}</span>
            ))}
          </div>
        </div>

        <section className="mt-20 max-w-1240 mx-auto">
          <h2 className="font-heading text-2xl md:text-3xl text-text mb-6">{COPY.value.title}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {COPY.value.items.map((item) => (
              <div key={item.t} className="rounded-xl border border-line p-5 bg-surface">
                <div className="font-display font-semibold text-text">{item.t}</div>
                <p className="mt-2 text-xs text-muted leading-relaxed">{item.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-20 max-w-1240 mx-auto">
          <div className="flex items-end justify-between gap-3 mb-6">
            <h2 className="font-heading text-2xl md:text-3xl text-text">{COPY.templatesIntro}</h2>
            <Link href="/templates" className="text-accent text-xs font-medium underline underline-offset-4 hover:opacity-80 whitespace-nowrap">
              {COPY.cta.secondary} →
            </Link>
          </div>
          {categorias.map((cat) => (
            <div key={cat.nome} className="mb-12">
              <div className="flex items-end justify-between gap-3 mb-6">
                <h2 className="font-heading font-400 italic text-[56px] md:text-[72px] leading-none text-text tracking-tight">
                  {cat.nome}
                </h2>
                <Link href="/templates" className="text-accent text-xs font-medium underline underline-offset-4 hover:opacity-80">
                  Ver todos →
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {cat.templates.map((t) => (
                  <TemplateCard key={t.slug} t={t} />
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="mt-20 border-t border-line pt-12 max-w-1240 mx-auto">
          <h3 className="font-heading font-400 italic text-2xl mb-8 text-text">Planos</h3>
          <p className="-mt-6 mb-8 text-sm text-muted">{COPY.plansIntro}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {planos.map((p) => (
              <div key={p.nome} className="rounded-xl border border-line p-5 bg-surface hover:border-accent/50 transition">
                <div className="font-display font-semibold text-lg">{p.nome}</div>
                <div className="mt-1 text-text font-mono text-lg">{p.preco}</div>
                <div className="mt-2 text-xs text-muted">{p.creditos}</div>
                <a href="/cobranca" className="mt-4 block text-accent text-xs font-medium underline underline-offset-4">Escolher</a>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface py-10 max-w-1240 mx-auto px-4">
        <p className="text-xs text-muted text-center">{COPY.footerBlurb}</p>
      </footer>

      <script id="analyze-script" dangerouslySetInnerHTML={{ __html: `
        function analisar(){
          const inp = document.getElementById('analyzeUrl');
          const btn = document.getElementById('analyzeBtn');
          const msg = document.getElementById('analyzeMsg');
          const res = document.getElementById('analyzeRes');
          const url = inp.value.trim();
          if(!url){ msg.textContent = 'Digite um endereço de site.'; msg.className='mt-4 text-sm text-red-400 min-h-[1.2rem]'; return; }
          btn.disabled = true; btn.textContent = 'Analisando...';
          msg.textContent = ''; res.textContent = '';
          fetch('/api/analyze', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({url}) })
            .then(async r => { const d = await r.json(); if(!r.ok){ msg.textContent = d.error || 'Erro ao analisar.'; msg.className='mt-4 text-sm text-red-400 min-h-[1.2rem]'; btn.disabled=false; btn.textContent='${COPY.cta.analyze} →'; return; }
              msg.textContent = '';
              res.innerHTML = '<strong>'+(d.name||'Produto')+'</strong> · '+d.niche+' · benefícios: '+(d.benefits||[]).slice(0,3).join(', ')+'. <a href="/estudio?template='+encodeURIComponent('demo')+'&url='+encodeURIComponent(url)+'" class="text-accent underline underline-offset-2">Abrir no estúdio →</a>';
            })
            .catch(()=>{ msg.textContent='Erro ao analisar.'; msg.className='mt-4 text-sm text-red-400 min-h-[1.2rem]'; btn.disabled=false; btn.textContent='${COPY.cta.analyze} →'; });
        }
        document.getElementById('analyzeBtn')?.addEventListener('click', analisar);
        document.getElementById('analyzeUrl')?.addEventListener('keypress', e=>{ if(e.key==='Enter') analisar(); });
      `}} />
    </div>
  );
}

const categorias: { nome: string; templates: any[] }[] = [
  { nome: "UGC", templates: TEMPLATES.filter((t) => t.categoria === "UGC").slice(0, 8) },
  { nome: "Falando pra câmera", templates: TEMPLATES.filter((t) => t.categoria === "Falando pra câmera").slice(0, 8) },
  { nome: "Podcast", templates: TEMPLATES.filter((t) => t.categoria === "Podcast").slice(0, 8) },
  { nome: "Entrevista de rua", templates: TEMPLATES.filter((t) => t.categoria === "Entrevista de rua").slice(0, 8) },
];

const planos: { nome: string; preco: string; creditos: string }[] = [
  { nome: "Free", preco: "R$ 0", creditos: "2 créditos" },
  { nome: "Starter", preco: "R$ 197", creditos: "10 créditos" },
  { nome: "Pro", preco: "R$ 497", creditos: "30 créditos" },
  { nome: "Scale", preco: "R$ 1.297", creditos: "100 créditos" },
  { nome: "Agência", preco: "R$ 2.997", creditos: "300 créditos" },
];

function TemplateCard({ t }: { t: any }) {
  return (
    <Link href={`/estudio?template=${t.slug}`} className="group block">
      <div className="relative aspect-[.5625/1] rounded-xl overflow-hidden border border-line bg-black/40">
        <img src={t.poster} alt={t.nome} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
        <video className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-60 transition duration-300" muted loop playsInline preload="none" poster={t.poster}>
          <source src={t.video} type="video/mp4" />
        </video>
        {t.novo && <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-medium bg-black/60 text-white border border-white/10 backdrop-blur">Novo</span>}
        <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition"></div>
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
          <div className="text-xs font-medium text-white">{t.nome}</div>
          <div className="text-[10px] text-muted/80">{t.dur}s · {t.categoria}</div>
        </div>
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
          <div className="bg-accent/90 text-black px-3 py-1 rounded text-xs font-medium whitespace-nowrap">Usar template</div>
        </div>
      </div>
    </Link>
  );
}
