#!/usr/bin/env bash
# Verificação end-to-end do Orkestrion. Exit 0 = tudo verde.
set -u
cd "$(dirname "$0")/.."
PORT=3100
BASE="http://127.0.0.1:$PORT"
fail=0
say(){ printf '%s\n' "$*"; }

say "== build =="
if pnpm build >/tmp/orkestrion_build.log 2>&1; then say "build OK"; else say "BUILD FALHOU"; tail -40 /tmp/orkestrion_build.log; exit 1; fi

say "== start =="
PORT=$PORT pnpm start >/tmp/orkestrion_start.log 2>&1 &
SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT
for i in $(seq 1 40); do curl -fsS "$BASE/" >/dev/null 2>&1 && break; sleep 1; done

check(){ code=$(curl -s -o /tmp/orkestrion_body -w '%{http_code}' "$1"); if [ "$code" = "200" ]; then say "OK  $1"; else say "FAIL $1 -> $code"; fail=1; fi; }

say "== rotas =="
for r in / /estudio /fila /biblioteca /templates /atores /swipe /cobranca /config /plugin; do check "$BASE$r"; done

say "== home tem copy =="
curl -fsS "$BASE/" | grep -q "anúncios vencedores" && say "OK copy" || { say "FAIL copy"; fail=1; }

say "== API: criar vídeo =="
VID=$(curl -fsS -X POST "$BASE/api/videos" -H 'content-type: application/json' -H 'Idempotency-Key: smoke1' \
  --data '{"script_id":"s1","template_id":"t1","actor_id":"a1","formatos":["9x16"],"duracoes":[15]}' | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')
if [ -n "$VID" ]; then say "OK video id=$VID"; check "$BASE/video/$VID"; else say "FAIL criar video"; fail=1; fi

say "== resultado =="
[ $fail -eq 0 ] && { say "SMOKE VERDE"; exit 0; } || { say "SMOKE VERMELHO"; exit 1; }
