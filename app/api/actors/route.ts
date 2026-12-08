// GET /api/actors?regiao=&premium=
export const runtime = "nodejs";
export const maxDuration = 15;

import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const regiao = searchParams.get("regiao") || undefined;
    const premium = searchParams.get("premium");
    let sql = `select id,name as nome,region as regiao,age_band as idade,genero,skin_tone as tom_pele,angle as angulo,base_image_url as img,is_premium as premium,is_active from actors where is_active = true`;
    const params: any[] = [];
    if (regiao) { params.push(regiao); sql += ` and region = $${params.length}`; }
    if (premium === "true") { params.push(true); sql += ` and is_premium = $${params.length}`; }
    sql += ` order by name limit 60`;
    const { rows } = await query<any>(sql, params);
    return NextResponse.json({ actors: rows });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
