// Rotas institucionais públicas do Arcads, espelhando os HTMLs já arquivados em .refs/site/.
// URLs derivadas de <link rel="canonical"> nos arquivos arquivados (exceto /verify: sem canonical,
// confirmado pelo id "verify" na rota RSC de route-verify.html e por .refs/harvest.json links).
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fetchHtml, jitter } from "./stealth";

export const PAGES: { url: string; filename: string }[] = [
  { url: "https://app.arcads.ai/models", filename: "route-models.html" },
  { url: "https://app.arcads.ai/models/for/ai-ad-editing", filename: "route-models_for_ai-ad-editing.html" },
  { url: "https://app.arcads.ai/models/for/ai-product-images", filename: "route-models_for_ai-product-images.html" },
  { url: "https://app.arcads.ai/models/for/talking-actor-ugc", filename: "route-models_for_talking-actor-ugc.html" },
  { url: "https://app.arcads.ai/models/for/ugc-video-ads", filename: "route-models_for_ugc-video-ads.html" },
  { url: "https://app.arcads.ai/skills", filename: "route-skills.html" },
  { url: "https://app.arcads.ai/verify", filename: "route-verify.html" },
];

// Sequencial com jitter entre GETs; falha de uma página não derruba as outras.
export async function archivePages(
  opts?: { outDir?: string; pages?: typeof PAGES },
): Promise<{ ok: string[]; failed: { url: string; error: string }[] }> {
  const outDir = opts?.outDir ?? join(process.cwd(), "docs", "recon", "site");
  const pages = opts?.pages ?? PAGES;
  const ok: string[] = [];
  const failed: { url: string; error: string }[] = [];
  await mkdir(outDir, { recursive: true });

  for (const [i, page] of pages.entries()) {
    if (i > 0) await jitter(3000, 9000);
    try {
      const res = await fetchHtml(page.url, { referer: "https://www.arcads.ai/" });
      if (res.status !== 200 || res.body === null) {
        failed.push({ url: page.url, error: `status ${res.status}` });
        continue;
      }
      const path = join(outDir, page.filename);
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, res.body, "utf8");
      ok.push(page.url);
    } catch (err) {
      failed.push({ url: page.url, error: err instanceof Error ? err.message : String(err) });
    }
  }
  return { ok, failed };
}