import TemplatesCatalog from "@/components/templates/TemplatesCatalog";
import { COPY } from "@/lib/copy";

export const metadata = { title: `Templates — ${COPY.brand}` };

export default function TemplatesPage() {
  return (
    <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-4">
      <h1 className="font-heading text-[34px] text-text md:text-[42px]">{COPY.brand}</h1>
      <p className="text-sm text-muted">{COPY.templatesIntro}</p>
      <TemplatesCatalog />
    </div>
  );
}