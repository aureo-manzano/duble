// Escada de bypass por fonte (custo crescente). Decide receita e aplica cooldown.
import type { Source, SourceState } from "./sources/types";
import { readSourceState, writeSourceState } from "./sources/types";

export type BypassTier = "html" | "api" | "curl-imp" | "playwright" | "proxy";

export function detectWaf(headers: Headers, body: string): string | null {
  const hay = `${body.slice(0, 2000)} ${headers.get("server") ?? ""}`.toLowerCase();
  if (hay.includes("cloudflare") || headers.get("cf-ray")) return "cloudflare";
  if (hay.includes("datadome")) return "datadome";
  if (hay.includes("akamai")) return "akamai";
  if (hay.includes("perimeterx") || hay.includes("px-captcha")) return "perimeterx";
  if (/access denied|captcha|verify you are human/i.test(body.slice(0, 4000))) return "challenge";
  return null;
}

export async function isCoolingDown(source: Source): Promise<boolean> {
  const st = await readSourceState(source.id);
  if (!st.cooldownUntil) return false;
  return Date.now() < Date.parse(st.cooldownUntil);
}

export async function markCooldown(source: Source, hours = 48, reason?: string): Promise<SourceState> {
  const st = await readSourceState(source.id);
  const next: SourceState = {
    ...st,
    cooldownUntil: new Date(Date.now() + hours * 3600_000).toISOString(),
    lastStats: { ...(typeof st.lastStats === "object" && st.lastStats ? st.lastStats : {}), cooldownReason: reason ?? "waf" },
  };
  await writeSourceState(source.id, next);
  return next;
}

export async function recordRun(source: Source, stats: unknown): Promise<void> {
  const st = await readSourceState(source.id);
  await writeSourceState(source.id, { ...st, lastRun: new Date().toISOString(), lastStats: stats, cooldownUntil: undefined });
}
