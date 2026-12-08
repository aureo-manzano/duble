// POST /api/credits/topup — adiciona créditos.
export const runtime = "nodejs";
export const maxDuration = 15;

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { credit } from "@/lib/workspace";
import { resolveWsId } from "@/lib/resolveWs";

export async function POST(req: Request) {
  try {
    const jar = await cookies();
    const ws = jar.get("ws")?.value || "ws_demo";
    const wsIdRes = await resolveWsId(ws);
    const { pack = 10 } = await req.json();
    const bal = await credit(wsIdRes, Number(pack), "topup", null);
    return NextResponse.json({ credits: bal });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
