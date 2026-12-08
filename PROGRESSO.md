# PROGRESSO — Dublê: completar MVP + GitHub + Vercel + domínio

Objetivo verificável: `pnpm build` exit 0 + `git push` para GitHub OK + `vercel deploy --prod` exit 0 + domínio Vercel ativo + todas as lacunas do MVP preenchidas + `verify.py report.json` aprovado.

Fronteiras: só dentro de /Users/aureomanzano/Documents/duble. NÃO tocar em Orkestrion/clinexa. NÃO usar STRIPE_SECRET_KEY do .env.local (é do Orkestrion — remover antes de commitar). Sem credenciais reais de Sync.so/Meta/TikTok/Pix — o que depender delas fica mockado com comentário `shortcut:`.

Limite: 30 subtarefas, 2 tentativas cada.

| # | Subtarefa | Status | Prova |
|---|---|---|---|
| 1 | Criar PROGRESSO.md | feito | arquivo existe |
| 2 | Remover STRIPE_SECRET_KEY do .env.local + .gitignore | pendente | grep sk_live .env.local vazio |
| 3 | Git init + commit inicial + criar repo GitHub via gh | pendente | gh repo list mostra duble |
| 4 | Completar: GET /api/scripts/:id | pendente | pnpm build exit 0 |
| 5 | Completar: 3 formatos (9:16, 4:5, 1:1) no render | pendente | ffprobe 1080x1350 e 1080x1080 |
| 6 | Completar: ALIGN por frase (duração real do segmento) | pendente | pipeline ready com duração_s real |
| 7 | Completar: SCRIPT_FINALIZE (densidade 2,4 palavras/s) | pendente | Ollama gera script com duração alvo |
| 8 | Completar: painel admin mínimo em /config | pendente | /config 200, lista vídeos ws |
| 9 | Completar: cadastro/onboarding simulado real (cookie ws) | pendente | POST /api/auth/login cria cookie ws |
| 10 | Completar: B-roll placeholder no compose | pendente | vídeo tem 2+ cenas |
| 11 | Completar: webhook stubs idempotentes (stripe/pix) | pendente | rotas /api/webhooks/* 200 |
| 12 | git add/commit tudo + push main | pendente | git status limpo no remoto |
| 13 | vercel login + vercel deploy --prod | pendente | vercel domains lista domínio |
| 14 | smoke final no domínio Vercel: / 200, POST /api/videos → {id}, GET /video/:id 200 | pendente | curl 200 em todas |
| 15 | report.json agent-report v1 + verify.py aprovado | pendente | ok: true, 0 failed |

Decisões: 2026-12-08 · deploy aprovado pelo usuário (L3) · STRIPE_SECRET_KEY removida do .env antes de commitar · lacunas que precisam credencial externa ficam mockadas com shortcut.

Último erro: (nenhum ainda)
