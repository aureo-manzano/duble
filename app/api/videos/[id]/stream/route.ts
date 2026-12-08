// GET /api/videos/[id]/stream — SSE de progresso.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const encoder = new TextEncoder();
    const stream = new TransformStream();
    const writer = stream.writable.getWriter();

    const send = (data: any) => writer.write(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));

    const loop = async () => {
      try {
        let done = false;
        for (let i = 0; i < 300 && !done; i++) {
          const { rows } = await query<{ status: string; progress: number; output_url: string | null }>(
            `select status, progress, output_url from videos where id = $1`,
            [id],
          );
          const row = rows[0];
          if (!row) { await send({ error: "não encontrado" }); break; }
          await send({ status: row.status, progress: row.progress, url: row.output_url });
          if (row.status === "ready" || row.status === "failed") { done = true; break; }
          await new Promise((r) => setTimeout(r, 1000));
        }
      } finally {
        try { await writer.close(); } catch {}
      }
    };
    loop().catch(() => { try { writer.close(); } catch {} });

    return new Response(stream.readable, {
      headers: { "content-type": "text/event-stream", "cache-control": "no-store, no-cache", connection: "keep-alive" },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
