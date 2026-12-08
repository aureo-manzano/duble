import Link from "next/link";
import TemplateCard from "./TemplateCard";
import type { Template } from "@/lib/types";

export default function SecaoCategoria({
  titulo,
  templates,
}: {
  titulo: string;
  templates: Template[];
}) {
  return (
    <section className="mt-14">
      <div className="flex items-end justify-between">
        <h2 className="font-heading text-[34px] capitalize leading-none text-text md:text-[56px]">
          {titulo}
        </h2>
        <Link
          href="/templates"
          className="flex h-10 shrink-0 items-center rounded-full border border-line bg-bg/60 px-5 text-sm text-text transition-colors hover:bg-surface-2"
        >
          Ver tudo ↗
        </Link>
      </div>
      <div className="mt-6 flex gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {templates.map((t) => (
          <TemplateCard key={t.slug} template={t} />
        ))}
      </div>
    </section>
  );
}