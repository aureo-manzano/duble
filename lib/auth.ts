import { cookies } from "next/headers";
import { verifyWs, WS_COOKIE } from "./auth-sign";

export type Workspace = {
  workspace_id: string;
  credits: number;
};

// Cookie "ws" senão o workspace demo fixo (criado no seed).
// Quando AUTH_SECRET está definido, o cookie é assinado (id.mac) e validado.
export async function getDemoWorkspace(): Promise<Workspace> {
  const jar = await cookies();
  const raw = jar.get(WS_COOKIE)?.value;
  const verified = verifyWs(raw);
  return { workspace_id: verified || "ws_demo", credits: 2 };
}

