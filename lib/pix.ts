// Cobrança PIX via OpenPix/Woovi (OAuth2 client_credentials), adaptado do padrão
// orkestrion-app/lib/billing/pix-oauth.ts + pix.ts. Token em cache até expirar; nunca loga segredo.

import { randomUUID } from "node:crypto";
import { env } from "./config";

export type CredenciaisOAuth = { clientId: string; clientSecret: string };
export type ResultadoValidacao = { ok: true } | { ok: false; motivo: string };

/** Mesma validação do orkestrion-app: rejeita vazio/Bearer/espaços/placeholder/curto, sem vazar o valor. */
export function validarCredenciaisPix(
  value: string | undefined,
  env_: Record<string, string | undefined> = process.env,
): ResultadoValidacao {
  if (!value || value.trim() === "") return { ok: false, motivo: "OPENPIX_CLIENT_ID ausente" };
  if (value.startsWith("Bearer ")) return { ok: false, motivo: "não deve conter prefixo 'Bearer '" };
  if (/\s/.test(value)) return { ok: false, motivo: "não deve conter espaços" };
  if (value.includes("dummy") || value.includes("placeholder") || value.includes("example"))
    return { ok: false, motivo: "contém placeholder/dummy" };
  if (value.length < 8) return { ok: false, motivo: "muito curto" };
  const secret = env_.OPENPIX_CLIENT_SECRET;
  if (!secret || secret.length < 8) return { ok: false, motivo: "OPENPIX_CLIENT_SECRET ausente ou curto" };
  return { ok: true };
}

/** Credenciais OAuth lidas do env; null se ausentes/inválidas. */
export function lerCredenciais(
  env_: Record<string, string | undefined> = process.env,
): CredenciaisOAuth | null {
  const clientId = env_.OPENPIX_CLIENT_ID ?? env_.OPENPIX_CLIENT_SECRET_ID;
  const clientSecret = env_.OPENPIX_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;
  if (clientId.length < 8 || clientSecret.length < 8) return null;
  return { clientId, clientSecret };
}

/**
 * A OpenPix recusa comentário com emoji/travessão. Mantém só letras (com acento), números e pontuação simples.
 */
export function comentarioPix(texto: string): string {
  return texto
    .replace(/[\u2012-\u2015\u2212]/g, "-")
    .replace(/[^\p{L}\p{N} .,:;()\-\/#+%]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 140);
}

let cache: { token: string; expiraEm: number } | null = null;

/** Pede access_token novo via OAuth client_credentials (ignora cache). */
async function obterTokenPix(
  cred: CredenciaisOAuth,
  fetchImpl: typeof fetch = fetch,
): Promise<string> {
  const p = new URLSearchParams();
  p.set("grant_type", "client_credentials");
  p.set("client_id", cred.clientId);
  p.set("client_secret", cred.clientSecret);
  const r = await fetchImpl(`${env.OPENPIX_APP_BASE_URL}/oauth/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
      Authorization: `Basic ${Buffer.from(`${cred.clientId}:${cred.clientSecret}`).toString("base64")}`,
      "User-Agent": "duble-pix/1.0",
    },
    body: p.toString(),
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`Pix OAuth falhou: ${r.status}`);
  const j = (await r.json()) as { access_token?: unknown; expires_in?: unknown };
  const token = typeof j.access_token === "string" ? j.access_token : "";
  if (!token) throw new Error("Pix OAuth sem access_token");
  const exp = typeof j.expires_in === "number" ? j.expires_in : 3600;
  cache = { token, expiraEm: Date.now() + Math.max(0, exp - 60) * 1000 };
  return token;
}

/** Token válido do cache, ou um novo. */
async function tokenValido(cred: CredenciaisOAuth, fetchImpl?: typeof fetch): Promise<string> {
  if (cache && cache.expiraEm > Date.now()) return cache.token;
  return obterTokenPix(cred, fetchImpl);
}

/** Descarta o cache (usar após 401). */
export function invalidarToken(): void { cache = null; }

export type CobrancaPix = { paymentLinkURL: string; qrCodeImage: string; correlationID: string; brCode: string };

/**
 * Cria cobrança PIX. POST /api/v1/charge com correlationID único (uuid), value em centavos.
 * Idempotente no provedor pelo correlationID. Throw 'Pix não configurado.' sem credenciais.
 */
export async function criarCobrancaPix(input: {
  credits: number;
  workspaceId: string;
  amountCents: number;
}): Promise<CobrancaPix> {
  const cred = lerCredenciais();
  if (!cred) throw new Error("Pix não configurado.");
  const correlationID = randomUUID();
  const body = {
    correlationID,
    value: input.amountCents,
    comment: comentarioPix(`Orkestrion ${input.credits} creditos`),
  };
  const token = await tokenValido(cred);
  const r = await fetch(`${env.OPENPIX_APP_BASE_URL}/api/v1/charge`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      // Cloudflare da OpenPix desafia requests sem UA (403 HTML).
      "User-Agent": "duble-pix/1.0",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  if (!r.ok) {
    if (r.status === 401) invalidarToken();
    const detalhe = (await r.text().catch(() => "")).replace(/\s+/g, " ").slice(0, 200);
    throw new Error(`OpenPix recusou a cobrança (${r.status}): ${detalhe}`);
  }
  const j = (await r.json()) as {
    charge?: Record<string, unknown>;
    brCode?: unknown;
    correlationID?: unknown;
  };
  // API atual: { charge: { qrCodeImage, brCode, ... }, brCode, correlationID }.
  const c = (j.charge ?? {}) as Record<string, unknown>;
  const s = (...vs: unknown[]) => (vs.find((v) => typeof v === "string" && v.length > 0) as string | undefined) ?? "";
  const paymentLinkURL = s(c.paymentLinkURL, (j as Record<string, unknown>).paymentLinkURL);
  const qrCodeImage = s(c.qrCodeImage, (j as Record<string, unknown>).qrCodeImage);
  const brCode = s(c.brCode, j.brCode);
  const cid = s(c.correlationID, j.correlationID) || correlationID;
  if (!qrCodeImage && !brCode) throw new Error("OpenPix sem qrcode/brCode na resposta");
  return { paymentLinkURL, qrCodeImage, correlationID: cid, brCode };
}