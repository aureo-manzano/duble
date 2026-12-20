import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "ws";
function secret(): string | null { return process.env.AUTH_SECRET || null; }

export function signWs(workspaceId: string): string {
  const s = secret();
  if (!s) return workspaceId; // modo demo sem segredo
  const mac = createHmac("sha256", s).update(workspaceId).digest("hex");
  return `${workspaceId}.${mac}`;
}

export function verifyWs(value: string | undefined): string | null {
  if (!value) return null;
  const s = secret();
  if (!s) return value; // demo
  const i = value.lastIndexOf(".");
  if (i <= 0) return null;
  const id = value.slice(0, i);
  const mac = value.slice(i + 1);
  const expected = createHmac("sha256", s).update(id).digest("hex");
  try {
    const a = Buffer.from(expected, "hex"); const b = Buffer.from(mac, "hex");
    if (a.length === b.length && timingSafeEqual(a, b)) return id;
  } catch { /* */ }
  return null;
}
export const WS_COOKIE = COOKIE;
