// Teste local do PIX sem rede: `pnpm exec tsx scripts/test-pix.ts`. Exit 0 = PASS.
// 1) validarCredenciaisPix rejeita vazio/Bearer/espaços/curto;
// 2) criarCobrancaPix com env vazio → throw 'Pix não configurado.';
// 3) rota /api/pix/charge responde 503 sem credenciais (handler direto com Request fake).
import assert from "node:assert";

const origId = process.env.OPENPIX_CLIENT_ID;
const origSecret = process.env.OPENPIX_CLIENT_SECRET;
delete process.env.OPENPIX_CLIENT_ID;
delete process.env.OPENPIX_CLIENT_SECRET;

async function main() {
  // 1) validação de credenciais
  const { validarCredenciaisPix } = await import("../lib/pix");
  assert.equal(validarCredenciaisPix(undefined).ok, false, "vazio deve falhar");
  assert.equal(validarCredenciaisPix("").ok, false, "string vazia deve falhar");
  assert.equal(validarCredenciaisPix("client-id-123", { OPENPIX_CLIENT_SECRET: "secret-123" }).ok, true, "válidas devem passar");
  const bearer = validarCredenciaisPix("Bearer abcdefgh12345", { OPENPIX_CLIENT_SECRET: "secret-123" });
  assert.equal(bearer.ok, false);
  const curto = validarCredenciaisPix("abc", { OPENPIX_CLIENT_SECRET: "secret-123" });
  assert.equal(curto.ok, false);
  const espacos = validarCredenciaisPix("abc def ghi", { OPENPIX_CLIENT_SECRET: "secret-123" });
  assert.equal(espacos.ok, false);
  const semSecret = validarCredenciaisPix("client-id-123", {});
  assert.equal(semSecret.ok, false, "sem secret deve falhar");
  console.log("1) validarCredenciaisPix OK");

  // 2) criarCobrancaPix sem credenciais → throw
  const { criarCobrancaPix } = await import("../lib/pix");
  await assert.rejects(
    criarCobrancaPix({ credits: 10, workspaceId: "ws_x", amountCents: 19700 }),
    /Pix não configurado\./,
  );
  console.log("2) criarCobrancaPix throw 'Pix não configurado.' OK");

  // 3) rota 503 sem credenciais
  const { POST } = await import("../app/api/pix/charge/route");
  const res = await POST(new Request("http://localhost/api/pix/charge", {
    method: "POST",
    body: JSON.stringify({ credits: 10 }),
  }));
  assert.equal(res.status, 503, `esperado 503, veio ${res.status}`);
  const json = (await res.json()) as { error?: string };
  assert.equal(json.error, "Pix não configurado.");
  console.log("3) rota /api/pix/charge → 503 sem credenciais OK");

  console.log("PASS");
}

main()
  .then(() => {
    if (origId !== undefined) process.env.OPENPIX_CLIENT_ID = origId;
    if (origSecret !== undefined) process.env.OPENPIX_CLIENT_SECRET = origSecret;
  })
  .then((v) => process.exit(0), (e) => { console.error(e); process.exit(1); });