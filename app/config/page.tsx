// Configurações (placeholder)
export default function ConfigPage() {
  return (
    <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-8">
      <h1 className="font-display font-medium text-[34px] md:text-[52px] leading-[1.1] tracking-tight">Configurações</h1>
      <div className="rounded-xl border border-line p-6 bg-surface space-y-4">
        <div className="text-xs text-muted uppercase tracking-wider">Workspace</div>
        <div className="text-sm text-text">Demo (ws_demo) — Free</div>
        <div className="text-xs text-muted uppercase tracking-wider">Contas de anúncio</div>
        <p className="text-sm text-muted">Conecte Meta Ads e TikTok Ads para exportar direto.</p>
      </div>
    </div>
  );
}
