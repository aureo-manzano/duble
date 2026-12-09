// Painel admin mínimo do workspace: saldo de créditos + tabela de vídeos com retry/cancel.
export const dynamic = "force-dynamic";

import Card from "@/components/ui/card";
import Badge from "@/components/ui/badge";
import Button from "@/components/ui/button";
import ConfigActions from "./actions";
import { query } from "@/lib/db";
import { resolveWsId } from "@/lib/resolveWs";
import { getDemoWorkspace } from "@/lib/auth";

type VideoRow = {
  id: string;
  status: string;
  progress: number;
  duration_s: number | null;
  aspect: string | null;
  output_url: string | null;
  error_code: string | null;
  created_at: Date | null;
};

export default async function ConfigPage() {
  const { workspace_id } = await getDemoWorkspace(); // cookie ws → slug/uuid
  const wsId = await resolveWsId(workspace_id);
  // Saldo real quando o workspace existe; fallback demo (getWs espera uuid, slug "ws_demo" quebra).
  const { rows: wRows } = await query<{ plan: string; credits_balance: number }>(
    `select plan, credits_balance from workspaces where id = $1`, [wsId]);
  const ws = wRows[0] ?? { plan: "free", credits_balance: 2 };
  const { rows } = await query<VideoRow>(
    `select id, status, progress, duration_s, aspect, output_url, error_code, created_at
     from videos where workspace_id = $1 order by created_at desc limit 50`,
    [wsId],
  );

  return (
    <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-8">
      <h1 className="font-display font-medium text-[34px] md:text-[52px] leading-[1.1] tracking-tight">
        Configurações
      </h1>

      <Card className="space-y-2">
        <div className="text-xs text-muted uppercase tracking-wider">Workspace</div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-text">{workspace_id === "ws_demo" ? "Demo (ws_demo)" : workspace_id}</span>
          <Badge>{ws.plan}</Badge>
        </div>
        <div className="text-xs text-muted uppercase tracking-wider pt-2">Saldo de créditos</div>
        <div className="text-2xl font-semibold text-accent">{ws.credits_balance}</div>
      </Card>

      <div className="rounded-xl border border-line bg-surface overflow-hidden">
        <div className="px-4 py-3 border-b border-line text-xs text-muted uppercase tracking-wider">
          Vídeos ({rows.length})
        </div>
        {rows.length === 0 ? (
          <p className="px-4 py-6 text-sm text-muted">Nenhum vídeo ainda. Gere o primeiro no Estúdio.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted uppercase tracking-wider border-b border-line">
                <th className="px-4 py-2 font-medium">ID</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2 font-medium">Progresso</th>
                <th className="px-4 py-2 font-medium">Duração</th>
                <th className="px-4 py-2 font-medium">Saída</th>
                <th className="px-4 py-2 font-medium">Criado em</th>
                <th className="px-4 py-2 font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((v) => (
                <tr key={v.id} className="border-b border-line last:border-b-0">
                  <td className="px-4 py-2 font-mono text-xs text-muted">{v.id.slice(0, 8)}…</td>
                  <td className="px-4 py-2">
                    <Badge className={v.status === "failed" ? "bg-red-500" : v.status === "ready" ? "bg-emerald-500" : ""}>
                      {v.status}
                      {v.error_code ? ` (${v.error_code})` : ""}
                    </Badge>
                  </td>
                  <td className="px-4 py-2 text-muted">{v.progress}%</td>
                  <td className="px-4 py-2 text-muted">
                    {v.duration_s != null ? `${v.duration_s}s` : "—"}
                    {v.aspect ? <span className="text-xs"> · {v.aspect}</span> : null}
                  </td>
                  <td className="px-4 py-2">
                    {v.output_url ? (
                      <a href={v.output_url} target="_blank" rel="noreferrer" className="text-accent underline underline-offset-2 text-xs break-all">
                        {v.output_url}
                      </a>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-muted text-xs">
                    {v.created_at ? new Date(v.created_at).toLocaleString("pt-BR") : "—"}
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-2">
                      {v.output_url && (
                        <a href={`/video/${v.id}`}>
                          <Button size="sm" variant="outline">Assistir</Button>
                        </a>
                      )}
                      <ConfigActions id={v.id} status={v.status} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}