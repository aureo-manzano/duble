// test-rls.ts — prova de isolamento por workspace via SET app.workspace.
// duble_user é SUPERUSER+BYPASSRLS, então o teste usa um role sem bypass:
// cria rls_tester (login), dá grants e reabre a conexão com ele.
// Rode com: pnpm exec tsx scripts/test-rls.ts
import { readFileSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";

const root = path.resolve(import.meta.dirname, "..");
for (const line of readFileSync(path.join(root, ".env.local"), "utf8").split("\n")) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m && !(m[1] in process.env)) process.env[m[1]] = m[2];
}

const url = process.env.DATABASE_URL!;
const admin = new Pool({ connectionString: url });

const WS_A = "aaaa0000-0000-4000-8000-00000000000a";
const WS_B = "bbbb0000-0000-4000-8000-00000000000b";
const VID_A = "11110000-0000-4000-8000-00000000000a";
const VID_B = "22220000-0000-4000-8000-00000000000b";

async function main(): Promise<void> {
  const c = await admin.connect();
  try {
    // Role sem bypass (idempotente).
    await c.query(`do $$ begin
      if not exists (select 1 from pg_roles where rolname = 'rls_tester') then
        create role rls_tester login;
      end if;
    end $$;`);
    await c.query(
      `grant usage on schema public to rls_tester;
       grant select, insert, update, delete on all tables in schema public to rls_tester;`,
    );

    // Inserts via admin (bypass RLS).
    await c.query(
      `insert into workspaces (id, name, slug) values
        ($1, 'Workspace A', 'rls-a'), ($2, 'Workspace B', 'rls-b')
       on conflict (id) do nothing`,
      [WS_A, WS_B],
    );
    await c.query(
      `insert into videos (id, workspace_id, status) values
        ($1, $2, 'draft'), ($3, $4, 'draft')
       on conflict (id) do nothing`,
      [VID_A, WS_A, VID_B, WS_B],
    );
    c.release();

    // Conexão como rls_tester: RLS efetiva. SET não aceita $n; usa literal.
    const testerUrl = url.replace(/^postgres:\/\/[^@]*@/, `postgres://rls_tester@`);
    const t = new Pool({ connectionString: testerUrl });
    try {
      const tc = await t.connect();
      await tc.query(`set app.workspace = '${WS_A}'`);
      const a = await tc.query("select id from videos order by id");
      const idsA = a.rows.map((r) => r.id as string);

      await tc.query(`set app.workspace = '${WS_B}'`);
      const b = await tc.query("select id from videos order by id");
      const idsB = b.rows.map((r) => r.id as string);
      tc.release();

      const passA = idsA.length === 1 && idsA[0] === VID_A;
      const passB = idsB.length === 1 && idsB[0] === VID_B;

      console.log(`videos visto em ws_a: [${idsA.join(", ")}] (esperado: ${VID_A})`);
      console.log(`videos visto em ws_b: [${idsB.join(", ")}] (esperado: ${VID_B})`);

      if (passA && passB) {
        console.log("PASS — RLS isola workspaces");
        process.exitCode = 0;
      } else {
        console.log("FAIL — vazamento entre workspaces");
        process.exitCode = 1;
      }
      await t.end();
    } catch (e) {
      await t.end();
      throw e;
    }
  } finally {
    await admin.end();
  }
}

main()
  .then(() => process.exit(process.exitCode ?? 0))
  .catch((e) => {
    console.error("FAIL —", e instanceof Error ? e.message : e);
    process.exit(1);
  });