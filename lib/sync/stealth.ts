// fetch puro não carrega Sentry/Jam/GTM como browser, então os headers de Chrome evitam bot-detection no servidor.
const UAS = [
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36",
];

export const UA: string = UAS[Math.floor(Math.random() * UAS.length)];

const CHROME_MAJOR = (() => {
  const m = UA.match(/Chrome\/(\d+)/);
  return m ? m[1] : "141";
})();

const ACCEPT_LANGUAGE = "pt-BR,pt;q=0.9,en;q=0.8";

const SEC_CH_UA = `"Google Chrome";v="${CHROME_MAJOR}", "Chromium";v="${CHROME_MAJOR}", "Not?A_Brand";v="24"`;

export function jitter(minMs = 3000, maxMs = 9000): Promise<void> {
  const ms = minMs + Math.random() * (maxMs - minMs);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export type HtmlResult = { status: number; body: string | null; etag: string | null };

export async function fetchHtml(
  url: string,
  opts?: { etag?: string | null; referer?: string; sameSite?: boolean },
): Promise<HtmlResult> {
  const headers: Record<string, string> = {
    "user-agent": UA,
    accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "accept-language": ACCEPT_LANGUAGE,
    "sec-ch-ua": SEC_CH_UA,
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": "macOS",
    "sec-fetch-dest": "document",
    "sec-fetch-mode": "navigate",
    "sec-fetch-site": opts?.sameSite ? "same-origin" : "none",
    "sec-fetch-user": "?1",
    "upgrade-insecure-requests": "1",
  };
  if (opts?.referer) headers["referer"] = opts.referer;
  if (opts?.etag) headers["if-none-match"] = opts.etag;

  const res = await fetch(url, { headers, redirect: "follow" });
  const etag = res.headers.get("etag");
  if (res.status === 304) {
    await res.body?.cancel();
    return { status: 304, body: null, etag: opts?.etag ?? null };
  }
  return { status: res.status, body: res.ok ? await res.text() : null, etag };
}

export async function fetchMedia(url: string): Promise<Response> {
  return fetch(url, {
    headers: {
      "user-agent": UA,
      accept: "image/avif,image/webp,image/apng,image/*,video/*,*/*;q=0.8",
      "accept-language": ACCEPT_LANGUAGE,
      referer: "https://app.arcads.ai/",
      "sec-fetch-dest": "video",
      "sec-fetch-mode": "no-cors",
      "sec-fetch-site": "cross-site",
    },
    redirect: "follow",
  });
}