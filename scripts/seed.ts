// seed.ts — carga inicial idempotente. Rode com: pnpm exec tsx scripts/seed.ts
// Sem dotenv no projeto: lê DATABASE_URL do .env.local diretamente.
import { readFileSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import { ACTORS } from "../lib/actors-data";

const root = path.resolve(import.meta.dirname, "..");
for (const line of readFileSync(path.join(root, ".env.local"), "utf8").split("\n")) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m && !(m[1] in process.env)) process.env[m[1]] = m[2];
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Ids fixos para idempotência (idempotente = roda 2x sem duplicar).
const WS_ID = "00000000-0000-4000-8000-000000000001";
const MEM_ID = "00000000-0000-4000-8000-0000000000a1";
const PROD_ID = "00000000-0000-4000-8000-0000000000b1";
const SCRIPT_ID = "00000000-0000-4000-8000-0000000000c1";
const LEDGER_ID = "00000000-0000-4000-8000-0000000000d1";
const actorId = (n: string) => `00000000-0000-4000-8000-${n.padStart(12, "0")}`;
const swipeId = (n: number) =>
  `00000000-0000-4000-9000-00000000${String(n).padStart(4, "0")}`;

async function main(): Promise<void> {
  const c = await pool.connect();
  try {
    await c.query(
      `insert into workspaces (id, name, slug, plan, credits_balance)
       values ($1, 'Workspace Demo', 'demo', 'free', 2)
       on conflict (id) do nothing`,
      [WS_ID],
    );

    await c.query(
      `insert into memberships (id, workspace_id, user_id, role, accepted_at)
       values ($1, $2, 'demo', 'owner', now())
       on conflict (id) do nothing`,
      [MEM_ID, WS_ID],
    );

    // actors: uuid derivado do id do catálogo (ator_1 -> ...0001)
    for (const a of ACTORS) {
      const n = a.id.replace("ator_", "");
      const [idadeFaixa] =
        a.idade < 30 ? ["18-29"] : a.idade < 40 ? ["30-39"] : ["40+"];
      await c.query(
        `insert into actors (id, name, region, age_band, genero, skin_tone, angle, base_image_url, is_premium)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         on conflict (id) do nothing`,
        [
          actorId(n),
          a.nome,
          a.regiao,
          idadeFaixa,
          a.genero,
          a.tom_pele,
          a.angulo,
          a.img,
          a.premium ?? false,
        ],
      );
    }

    await c.query(
      `insert into products (id, workspace_id, name, url, image_urls, extracted_benefits, extracted_objections, price_brl, niche)
       values ($1, $2, 'Suplemento Sono', 'https://example.com/suplemento-sono', array[]::text[],
               array['dorme rápido','acorda disposto'], array['preço','funciona mesmo?'], 97.90, 'suplemento')
       on conflict (id) do nothing`,
      [PROD_ID, WS_ID],
    );

    const swipe = [
      ["suplemento", "pas-so", "Se você toma café às 18h e dorme às 22h, olha isso.", 3.2],
      ["suplemento", "uac", "Todo mundo me perguntou por que eu dormia 9 horas.", 2.8],
      ["emagrecimento", "antes-depois", "30 dias depois da foto que ela quase não reconheceu.", 4.1],
      ["app", "demonstracao", "Gravei minha tela fazendo o que o app manda.", 1.9],
      ["servico", "prova-social", "Mais de 4.000 clientes em 2026. Por quê?", 2.4],
    ] as const;
    for (let i = 0; i < swipe.length; i++) {
      const [niche, framework, hook, roas] = swipe[i];
      await c.query(
        `insert into swipe_items (id, niche, framework, hook_text, roas_reported, platform, is_public, submitted_by)
         values ($1, $2, $3, $4, $5, 'meta', true, 'seed')
         on conflict (id) do nothing`,
        [swipeId(i + 1), niche, framework, hook, roas],
      );
    }

    await c.query(
      `insert into scripts (id, workspace_id, product_id, actor_id, framework, hook_text, body_text, cta_text, hook_score, model_used, tokens_in, tokens_out)
       values ($1, $2, $3, (select id from actors order by id limit 1), 'pas-so',
               'Se você acorda cansada todo dia, presta atenção nisso.',
               'Esse suplemento mudou minha rotina em duas semanas. Durmo melhor, render mais.',
               'Clica no link e vê o preço de hoje.', 8.4, 'ollama/qwen4-livre', 1800, 320)
       on conflict (id) do nothing`,
      [SCRIPT_ID, WS_ID, PROD_ID],
    );

    await c.query(
      `insert into credit_ledger (id, workspace_id, delta, reason, ref_id, balance_after)
       values ($1, $2, 2, 'signup', $3, 2)
       on conflict (id) do nothing`,
      [LEDGER_ID, WS_ID, WS_ID],
    );

    const tables = [
      "workspaces",
      "memberships",
      "actors",
      "products",
      "swipe_items",
      "scripts",
      "credit_ledger",
    ] as const;
    const counts: string[] = [];
    for (const t of tables) {
      const { rows } = await c.query(`select count(*)::int as n from ${t}`);
      counts.push(`${t}=${rows[0].n}`);
    }
    console.log("seed OK:", counts.join(" "));
  } finally {
    c.release();
  }
}

main()
  .then(() => pool.end())
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    return pool.end().then(() => process.exit(1));
  });