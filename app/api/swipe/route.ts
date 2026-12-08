// GET /api/swipe?niche=
export const runtime = "nodejs";
export const maxDuration = 15;

import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const niche = searchParams.get("niche") || undefined;
    let sql = `select id,niche,framework,hook_text as hook,roas_reported as roas,platform,thumb_url as thumb,is_public from swipe_items where is_public = true`;
    const params: any[] = [];
    if (niche) { params.push(niche); sql += ` and niche = $${params.length}`; }
    sql += ` order by roas desc nulls last, created_at desc limit 40`;
    const { rows } = await query<any>(sql, params);
    return NextResponse.json({ items: rows });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
