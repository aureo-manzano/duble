"use client";

import Link from "next/link";

export default function Topbar() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-bg/80 px-4 backdrop-blur">
      <button
        type="button"
        aria-label="Abrir menu"
        className="rounded-lg p-2 text-text hover:bg-surface-2 lg:hidden"
        onClick={() =>
          window.dispatchEvent(new CustomEvent("orkestrion:toggle-sidebar"))
        }
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <div className="ml-auto flex items-center gap-3">
        <Link href="/estudio" className="text-sm text-muted hover:text-text">
          Fazer demo
        </Link>
        <Link href="/estudio" className="text-sm text-muted hover:text-text">
          Entrar
        </Link>
        <Link href="/estudio" className="btn-accent px-4 py-1.5 text-sm font-semibold">
          Começar grátis
        </Link>
      </div>
    </header>
  );
}
