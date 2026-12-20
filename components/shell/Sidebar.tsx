"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Item = { label: string; href: string; icon: string; badge?: string };
type Group = { label: string; items: Item[] };

const GRUPOS: Group[] = [
  {
    label: "Pesquisa",
    items: [
      { label: "Rastrear anúncios de concorrentes", href: "#", icon: "🕵️" },
      { label: "Encontrar conteúdo viral", href: "#", icon: "🔥" },
      { label: "Analisar meus anúncios", href: "#", icon: "📊" },
      { label: "Encontrar meus vencedores", href: "#", icon: "🏆" },
    ],
  },
  {
    label: "Criar",
    items: [
      { label: "Vídeo", href: "/estudio", icon: "🎬" },
      { label: "Imagem", href: "#", icon: "🖼️" },
      { label: "Estúdio de animação", href: "#", icon: "✨", badge: "New" },
      { label: "Motion design", href: "#", icon: "🌀" },
    ],
  },
  {
    label: "Editar",
    items: [
      { label: "Remover fundo", href: "#", icon: "🪄" },
      { label: "Aumentar resolução", href: "#", icon: "🔍" },
      { label: "Adicionar legendas", href: "#", icon: "💬" },
      { label: "Estender vídeo", href: "#", icon: "↔️" },
    ],
  },
  {
    label: "Escalar",
    items: [
      { label: "Traduzir", href: "#", icon: "🌎" },
      { label: "Adicionar texto", href: "#", icon: "🔤" },
      { label: "Repurpose p/ Facebook", href: "#", icon: "📘" },
      { label: "Gerar variações", href: "#", icon: "🧬" },
    ],
  },
];

const MODELOS = ["Seedance 2.5", "Sora", "Veo 3", "Kling", "Nano Banana", "ElevenLabs"];

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-1 px-5 py-5">
      <span className="serif text-2xl font-bold text-text">Orkestrion</span>
      <span className="text-2xl font-bold text-accent">.</span>
    </Link>
  );
}

function Nav() {
  return (
    <nav className="flex-1 overflow-y-auto px-3 pb-4">
      {GRUPOS.map((g) => (
        <div key={g.label} className="mt-4">
          <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
            {g.label}
          </p>
          <ul className="space-y-0.5">
            {g.items.map((it) => (
              <li key={it.label}>
                {it.href === "#" ? (
                  <span
                    aria-disabled="true"
                    className="flex cursor-default items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-text/40"
                    title="Em breve"
                  >
                    <span aria-hidden>{it.icon}</span>
                    <span className="truncate">{it.label}</span>
                    <span className="ml-auto text-[10px] font-semibold uppercase tracking-wider text-muted">Em breve</span>
                    {it.badge && (
                      <span className="ml-auto rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        {it.badge}
                      </span>
                    )}
                  </span>
                ) : (
                  <Link
                    href={it.href}
                    className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-text/90 hover:bg-surface-2"
                  >
                    <span aria-hidden>{it.icon}</span>
                    <span className="truncate">{it.label}</span>
                    {it.badge && (
                      <span className="ml-auto rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        {it.badge}
                      </span>
                    )}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}

      <div className="mt-6">
        <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
          Modelos
        </p>
        <div className="flex flex-wrap gap-1.5 px-2">
          {MODELOS.map((m) => (
            <span
              key={m}
              className="rounded-full border border-line bg-surface-2 px-2 py-1 text-xs text-muted"
            >
              {m}
            </span>
          ))}
        </div>
      </div>
    </nav>
  );
}

function CreditosFooter() {
  return (
    <div className="border-t border-line p-4">
      <div className="glass p-3 text-sm">
        <p className="text-text">Saldo: <span className="font-semibold text-accent">2 créditos</span></p>
        <Link href="/cobranca" className="btn-accent mt-2 inline-block px-3 py-1 text-xs font-semibold">
          Fazer upgrade
        </Link>
      </div>
    </div>
  );
}

export default function Sidebar() {
  const [aberto, setAberto] = useState(false);

  // O Topbar dispara "orkestrion:toggle-sidebar" no click do hambúrguer.
  useEffect(() => {
    const handler = () => setAberto((v) => !v);
    window.addEventListener("orkestrion:toggle-sidebar", handler);
    return () => window.removeEventListener("orkestrion:toggle-sidebar", handler);
  }, []);

  return (
    <>
      {/* Sidebar fixa (desktop) */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-surface lg:flex">
        <Logo />
        <Nav />
        <CreditosFooter />
      </aside>

      {/* Drawer (mobile) */}
      {aberto && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setAberto(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col border-r border-line bg-surface">
            <Logo />
            <Nav />
            <CreditosFooter />
          </aside>
        </div>
      )}
    </>
  );
}
