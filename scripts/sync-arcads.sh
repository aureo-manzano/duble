#!/bin/bash
# S8: wrapper do launchd — sync arcads diário com jitter de 0–3h (evita colisão de rede/horário fixo).
set -u
export PATH="$HOME/.local/share/mise/shims:$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
cd "$(dirname "$0")/.."
# Jitter: dispara aleatoriamente até 3h (10800s) após o StartCalendarInterval das 09:00 do launchd.
sleep $((RANDOM % 10800))
mkdir -p ops/sync
exec caffeinate -i ./node_modules/.bin/tsx scripts/sync-arcads.ts --reencode >> ops/sync/launchd.log 2>&1