// Fila de geração com SSE por vídeo
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function FilaPage() {
  const [videos, setVideos] = useState<any[]>([]);
  const [progress, setProgress] = useState<Record<string, { status: string; progress: number; url: string | null }>>({});

  useEffect(() => {
    let mounted = true;
    fetch("/api/videos").then((r) => r.json()).then((d) => { if (mounted) setVideos(d.videos || []); });
    const iv = setInterval(() => {
      fetch("/api/videos").then((r) => r.json()).then((d) => { if (mounted) setVideos(d.videos || []); });
    }, 3000);
    return () => { mounted = false; clearInterval(iv); };
  }, []);

  useEffect(() => {
    let mounted = true;
    videos.forEach((v) => {
      const es = new EventSource(`/api/videos/${v.id}/stream`);
      es.onmessage = (ev) => {
        if (!mounted) return;
        const d = JSON.parse(ev.data);
        setProgress((p) => ({ ...p, [v.id]: { status: d.status, progress: d.progress, url: d.url } }));
        if (d.status === "ready" || d.status === "failed") es.close();
      };
      es.onerror = () => es.close();
    });
    return () => { mounted = false; };
  }, [videos]);

  
  return (
    <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-medium text-[34px] md:text-[52px] leading-[1.1] tracking-tight">Fila de produção</h1>
        <a href="/estudio" className="btn-accent px-3 py-1.5 rounded-md text-sm font-medium">Novo vídeo</a>
      </div>
      {videos.length === 0 ? (
        <div className="rounded-xl border border-line p-12 bg-surface text-center">
          <div className="text-muted text-lg">Nenhum vídeo ainda.</div>
          <div className="text-xs text-muted/60 mt-2">Crie seu primeiro anúncio no estúdio.</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {videos.map((v) => {
            const st = progress[v.id] || { status: v.status, progress: v.progress, url: v.output_url };
            return (
              <div key={v.id} className="rounded-xl border border-line p-4 bg-surface space-y-3">
                <div className="flex items-center justify-between">
                  <div className="font-medium text-sm text-text">{v.aspect} · {v.duration_s ?? "-"}s</div>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded ${st.status === "ready" ? "bg-green/20 text-green" : st.status === "failed" ? "bg-red/20 text-red" : "bg-accent/20 text-accent"}`}>{st.status}</span>
                </div>
                <div className="w-full bg-black/30 rounded-full h-2">
                  <div className={`bg-accent h-2 rounded-full transition duration-300`} style={{ width: `${Math.max(v.progress, st.progress)}%` }}></div>
                </div>
                <div className="text-xs text-muted">{Math.max(v.progress, st.progress)}%</div>
                {st.url && (
                  <a href={`/video/${v.id}`} className="block text-accent text-xs font-medium underline underline-offset-2 hover:underline">Assistir →</a>
                )}
                {st.status === "failed" && (
                  <button onClick={() => fetch(`/api/videos/${v.id}/retry`, { method: "POST" }).then(() => window.location.reload())} className="text-xs text-accent underline underline-offset-2">Tentar novamente</button>
                )}
                {st.status !== "ready" && st.status !== "failed" && (
                  <button onClick={() => fetch(`/api/videos/${v.id}/cancel`, { method: "POST" }).then(() => window.location.reload())} className="text-xs text-red-400 underline underline-offset-2">Cancelar</button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
