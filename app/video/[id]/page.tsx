// Detalhe do vídeo: player, download, exportar
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function VideoPage({ params }: { params: Promise<{ id: string }> }) {
  const [video, setVideo] = useState<any>(null);

  useEffect(() => {
    (async () => {
      const { id } = await params;
      const r = await fetch(`/api/videos/${id}`);
      const d = await r.json();
      setVideo(d.video);
    })();
  }, []);

  if (!video) return <div className="flex-1 p-8">Carregando…</div>;

  return (
    <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-medium text-[34px] md:text-[52px] leading-[1.1] tracking-tight">Vídeo {video.id.slice(0, 8)}</h1>
          <div className="text-muted text-sm">{video.aspect} · {video.duration_s ?? "-"}s · R$ {video.cost_brl ?? "-"}</div>
        </div>
        <Link href="/fila" className="btn-accent px-3 py-1.5 rounded-md text-sm font-medium">← Voltar à fila</Link>
      </div>
      <div className="rounded-xl border border-line bg-black/40 aspect-[.5625/1] max-w-[420px] relative overflow-hidden">
        {video.output_url ? (
          <video controls autoPlay className="w-full h-full object-cover" poster={video.thumb_url}>
            <source src={video.output_url} type="video/mp4" />
          </video>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-muted">Vídeo ainda não renderizado.</div>
        )}
        <div className="absolute top-3 right-3 px-2 py-1 rounded text-[10px] font-medium border border-white/10 bg-black/60">
          {video.status}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-line p-4 bg-surface space-y-2">
          <div className="text-xs font-medium text-muted">Download</div>
          {video.output_url && <a href={video.output_url} download className="text-accent text-sm underline underline-offset-2">Baixar MP4</a>}
        </div>
        <div className="rounded-xl border border-line p-4 bg-surface space-y-2">
          <div className="text-xs font-medium text-muted">Exportar</div>
          <button onClick={() => exportar("meta")} className="w-full py-2 rounded border border-line bg-black/30 text-xs text-accent hover:bg-accent/10">Meta Ads</button>
          <button onClick={() => exportar("tiktok")} className="w-full py-2 rounded border border-line bg-black/30 text-xs text-accent hover:bg-accent/10 mt-2">TikTok Ads</button>
        </div>
        <div className="rounded-xl border border-line p-4 bg-surface space-y-2">
          <div className="text-xs font-medium text-muted">Ações</div>
          <button onClick={() => fetch(`/api/videos/${video.id}/retry`, { method: "POST" }).then(() => window.location.reload())} className="w-full py-2 rounded border border-line bg-black/30 text-xs text-accent hover:bg-accent/10">Gerar novamente</button>
          <Link href={`/estudio?template=demo`} className="w-full block py-2 rounded border border-line bg-black/30 text-xs text-accent text-center hover:bg-accent/10">Nova variação</Link>
        </div>
      </div>
      {video.error_detail && <div className="rounded-xl border border-red/30 p-4 bg-red/10 text-xs text-red"><strong>Erro:</strong> {video.error_detail}</div>}
    </div>
  );

  function exportar(platform: string) {
    fetch("/api/exports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ videoId: video.id, platform }) }).then((r) => r.json()).then((d) => {
      alert(`Exportado para ${platform} (mock). ID: ${d.id}`);
    });
  }
}
