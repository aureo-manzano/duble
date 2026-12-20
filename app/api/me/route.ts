export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { getWs } from "@/lib/workspace";

export async function GET() {
  try {
    const ws = await getWs();
    return NextResponse.json({ ok: true, workspace: ws });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const status = msg === "Não autenticado" ? 401 : 200;
    return NextResponse.json({ ok: false, error: msg }, { status });
  }
}
