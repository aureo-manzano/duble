import { cookies } from "next/headers";

export type Workspace = {
  workspace_id: string;
  credits: number;
};

// Cookie "ws" senão o workspace demo fixo (criado no seed).
export async function getDemoWorkspace(): Promise<Workspace> {
  const jar = await cookies();
  const ws = jar.get("ws")?.value;
  return { workspace_id: ws || "ws_demo", credits: 2 };
}
