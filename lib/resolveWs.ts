import { query } from "./db";
const WS_DEMO_UUID = "00000000-0000-4000-8000-000000000001";
export async function resolveWsId(ws: string): Promise<string> {
  if (ws === "ws_demo" || !/^[0-9a-f-]{36}$/.test(ws)) return WS_DEMO_UUID;
  const { rows } = await query<{ id: string }>(`select id from workspaces where id = $1`, [ws]);
  return rows[0]?.id ?? WS_DEMO_UUID;
}
