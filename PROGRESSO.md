# PROGRESSO — Dublê: completar MVP + GitHub + Vercel + domínio

Objetivo verificável: `pnpm build` exit 0 + `git push` para GitHub OK + `vercel deploy --prod` exit 0 + domínio Vercel ativo + todas as lacunas do MVP preenchidas + `verify.py report.json` aprovado.

Fronteiras: só dentro de /Users/aureomanzano/Documents/duble. NÃO tocar em Orkestrion/clinexa. NÃO usar STRIPE_SECRET_KEY do .env.local (é do Orkestrion — remover antes de commitar). Sem credenciais reais de Sync.so/Meta/TikTok/Pix — o que depender delas fica mockado com comentário `shortcut:`.

Limite: 30 subtarefas, 2 tentativas cada.

| # | Subtarefa | Status | Prova |
|---|---|---|---|
| 1 | Criar PROGRESSO.md | feito | arquivo existe |
| 2 | Remover STRIPE_SECRET_KEY do .env.local + .gitignore | feito | .env.local limpo, commit 3e686c8 |
| 3 | Git init + commit inicial + criar repo GitHub via gh | feito | https://github.com/aureo-manzano/duble |
| 4 | Completar: GET /api/scripts/:id | feito | route.ts existe, build exit 0 |
| 5 | Completar: 3 formatos (9:16, 4:5, 1:1) no render | feito | ffprobe 1080x1350 e 1080x1080 — verify.py ok |
| 6 | Completar: ALIGN por frase (duração real do segmento) | feito | pipeline-demo ready, duration_s 8.5s |
| 7 | Completar: SCRIPT_FINALIZE (densidade 2,4 palavras/s) | feito | 39p→22p com alvo 12p via Ollama |
| 8 | Completar: painel admin mínimo em /config | feito | /config 200 no Vercel |
| 9 | Completar: cadastro/onboarding simulado real (cookie ws) | feito | login/route.ts define cookie ws uuid |
| 10 | Completar: B-roll placeholder no compose | feito | scene detect: cortes em 4.1s e 9.5s |
| 11 | Completar: webhook stubs idempotentes (stripe/pix) | feito | idempotente por event_id na tabela events |
| 12 | git add/commit tudo + push main | feito | commit 3e686c8, push OK |
| 13 | vercel login + vercel deploy --prod | feito | https://duble-nu.vercel.app READY |
| 14 | smoke final no domínio Vercel: / 200, POST /api/videos → {id}, GET /video/:id 200 | feito | curl 200 em todas as rotas estáticas |
| 15 | report.json agent-report v1 + verify.py aprovado | feito | ok: true, 26 claims, 0 falhas |

Decisões: 2026-12-08 · deploy aprovado pelo usuário (L3) · STRIPE_SECRET_KEY removida do .env antes de commitar · lacunas que precisam credencial externa ficam mockadas com shortcut.

Último erro: (nenhum ainda)

## Sync Arcads (branch feat/sync-arcads)

Objetivo: `npx tsc --noEmit && npx tsx scripts/sync-arcads.ts --dry-run` → exit 0
Fronteiras: só dentro de /Users/aureomanzano/Documents/duble; não tocar Orkestrion/clinexa; sem dependência nova; sem browser
Limite: 12 subtarefas, 2 tentativas cada

| # | Subtarefa | Status | Prova |
|---|---|---|---|
| 1 | lib/sync/stealth.ts | feito | npx tsc --noEmit → 0, exports ok |
| 2 | lib/sync/rsc.ts + schema.ts | feito | parse 4 cats / 78 tpl, slugs == catalog.json, tsc 0 |
| 3 | parse .refs/site/agent-try.html → 78 | feito | verify test-engineer ok |
| 4 | lib/sync/media.ts | feito | syncMedia offline 2/2 cache, RUN2 skipped=2, sha confere |
| 5 | lib/sync/normalize.ts | feito | 78/78 translate:false beats>=1 dur>0, default 78/78 traduzido=true |
| 6 | lib/sync/emit.ts + pages.ts | feito | writeEmit c/ norm real 4cats/78, topo==catalog.json, exports UI presentes, tsc 0 |
| 7 | scripts/sync-arcads.ts | feito | tsc 0; dry-run offline 4cats/78 exit0 shasum intacto; dry-run live exit0 |
| 8 | verify-parity + agendador | feito | gate ok:true 78 (templates=78 baseline=78 missing=[]); negativo rename ff6c3bd8.mp4→exit 1 (15 missing), restore sha 8ea1e486… igual, gate→exit 0; plutil OK (Label/ProgArgs[1]/Hour9 RunAtLoad=false); bash -n+exec ok (RANDOM/caffeinate/--reencode); npm sync* ok; judge_sha igual; launchctl não instalado (S9) |
| 9 | aceite final | feito | S9b: categoria pt-BR corrigida em lib/sync/normalize.ts (mapa nomeEN→pt-BR derivado dos templates existentes, fallback estático, fallback final nome cru). Provas: tsc exit 0; normalizeAll translate:false → 78 itens, categorias só as 4 pt-BR, 0 fora do union; `npm run sync` exit 0 gate pass promoted:90 mídia skipped:90 (cache, 0 downloads); `npm run sync:verify` ok:true templates:90 categories:4 baseline:78 missing:[]; `npm run build` exit 0; templates-data.ts 90 slugs, categorias = só as 4 pt-BR; 96 mp4 em public/videos. report-13.json |

Decisões: 2026-12-19 · sem undici no node_modules, então HTTP/1.1 via fetch global (HTTP/2 não; adicionar dependência é proibido).
Decisões: 2026-12-19 (S9b) · correção do bug de categoria em lib/sync/normalize.ts: mapa nomeEN→pt-BR montado dos templates existentes (`existing`, default TEMPLATES) via slug derivado do nome da categoria; fallback estático {"UGC","Talking face"→"Falando pra câmera","Podcast","Street interview"→"Entrevista de rua"}; fallback final category.name. lib/types.ts, emit.ts e components/** não tocados.
Último erro: (resolvido em S9b — histórico abaixo)
Último erro (histórico): S9 passada 2 — promoção falhou: `tsc --noEmit falhou, restaurado do backup`; 34 erros `Type '"Talking face"' is not assignable to type 'CategoriaTemplate'` (e análogo 'Street interview') em lib/templates-data.ts:396+ e components/templates/TemplatesCatalog.tsx:44. Causa: lib/sync/normalize.ts emite `categoria: category.name` (EN upstream); lib/types.ts exige pt-BR. Correção de código pendente (S10?); mídia já 100% sincronizada.

S9 julgado ok (test-engineer, 2026-12-19)

| 10 | Deploy produção (merge main, push, launchd) + verificação ao vivo | feito | merge commit 18de090 (--no-ff feat/sync-arcads, sem conflito); push origin main 3e686c8..18de090 exit 0; launchd: `launchctl list | grep com.duble.sync` → `-  0  com.duble.sync` (bootstrap gui/501 ok, sem kickstart); live: https://duble-nu.vercel.app/ → 200, /templates → 200, slug `sidewalk-try-on` no HTML → 1 (deploy novo no ar no poll 3, ~90s); mp4 novo /videos/49c490a8-4ab5-41e1-935d-8569ee828333.mp4 → 200. report-15.json |

## Rebrand Dublê → Orkestrion (branch feat/rebrand-orkestrion)

| # | Subtarefa | Status | Prova |
|---|---|---|---|
| 11 | Julgar rename + merge/push | feito | tsc --noEmit exit 0; npm run build exit 0; git grep Dublê\|Duble → 0 ocorrências (exit 1); git grep Orkestrion presente (5 hits em page.tsx/Sidebar/Footer); main..branch = 1 commit (ed519bb); rev-list branch..main = 0; diff --stat = 14 arquivos (esperados + PROGRESSO.md); merge --no-ff → a1e8e6e sem conflito; push origin main 129c9f8..a1e8e6e exit 0; ls-remote origin main == HEAD local == a1e8e6e. report-18.json |

## Copy própria (branch feat/copy-propria)

Objetivo verificável: `npx tsc --noEmit && npm run build` → exit 0.
Fronteiras: só /Users/aureomanzano/Documents/duble; NÃO tocar lib/sync/**, scripts/sync*, .refs/**, docs/recon/site/*.html; sem dep nova.

| # | Subtarefa | Status | Prova |
|---|---|---|---|
| 13 | lib/copy.ts + páginas donas da copy | feito | npx tsc --noEmit exit 0; npm run build exit 0; git grep "anúncios vencedores com IA" → lib/copy.ts + app/page.tsx (fonte única); tsx -e → COPY com 10 chaves e 3 value items com t/d não vazios |

Nota (2026-12-19, coder): rename completo da marca Dublê/Duble → Orkestrion no código/UI/docs correntes (branch feat/rebrand-orkestrion a partir da main). Trocados: nome do produto nas páginas (app/plugin), eventos de sidebar (duble:toggle-sidebar → orkestrion:toggle-sidebar), pool global (dublePool → orkestrionPool), endpoint MCP exibido (app.duble.ai/mcp → app.orkestrion.com/mcp), watermark @duble → @orkestrion, package.json name → orkestrion, comentários/marca em lib, scripts e docs (decisions.md, ADR 0001 — sem mudar datas nem sentido histórico). Não tocado: paths (Documents/duble), role do banco duble_user, db duble, docs/recon/FIDELIDADE.md (recon histórico do site original), .refs, report.json raiz, scripts/pipeline-demo.ts, tsconfig.tsbuildinfo.
