import Link from "next/link";
import type { Template } from "@/lib/types";

// Server component: o hover é só CSS (group-hover). Sem JS no cliente.
export default function TemplateCard({ template }: { template: Template }) {
  return (
    <div className="group w-[170px] shrink-0 sm:w-[193px]">
      <Link href={`/estudio?template=${template.slug}`} className="block">
        <div className="relative overflow-hidden rounded-card bg-surface-2 ring-1 ring-inset ring-white/10 transition-all duration-200 group-hover:-translate-y-1 group-hover:scale-[1.035] group-hover:shadow-2xl">
          <video
            muted
            loop
            playsInline
            autoPlay
            preload="none"
            poster={template.poster}
            className="aspect-[0.5625/1] w-full object-cover"
          >
            <source src={template.video} type="video/mp4" />
          </video>

          {template.novo && (
            <span className="absolute left-2 top-2 rounded-md bg-black/35 px-1.5 py-0.5 text-xs font-medium text-white backdrop-blur">
              Novo
            </span>
          )}

          {/* Overlay "Usar template": só no hover */}
          <span className="absolute inset-x-2 bottom-2 flex h-8 items-center justify-between rounded-[4.8px] border border-white/25 bg-black/35 pl-3 pr-2.5 text-xs font-medium text-white/90 opacity-0 backdrop-blur transition-opacity duration-200 group-hover:opacity-100">
            Usar template
            <span aria-hidden>↗</span>
          </span>
        </div>
      </Link>
      <p className="mt-2 text-sm font-medium text-text">{template.nome}</p>
      <p className="text-xs text-muted">{template.dur}s</p>
    </div>
  );
}