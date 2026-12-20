#!/usr/bin/env bash
# db.sh — aplica o schema do Orkestrion no cluster local (porta 5544).
# reset = drop schema public + recria + aplica schema; apply = só aplica.
set -euo pipefail

PROJ=/Users/aureomanzano/Documents/duble
PSQL=/Users/aureomanzano/.local/share/mise/installs/postgres/17/.mise-bins/psql

DATABASE_URL=$(grep '^DATABASE_URL=' "$PROJ/.env.local" | head -1 | cut -d= -f2-)
export DATABASE_URL

cmd="${1:-apply}"

case "$cmd" in
  reset)
    "$PSQL" "$DATABASE_URL" -c "drop schema public cascade; create schema public; create extension if not exists pgcrypto;"
    "$PSQL" "$DATABASE_URL" -f "$PROJ/lib/schema.sql"
    ;;
  apply)
    "$PSQL" "$DATABASE_URL" -f "$PROJ/lib/schema.sql"
    ;;
  *)
    echo "uso: bash scripts/db.sh [reset|apply]" >&2
    exit 2
    ;;
esac

echo "db.sh $cmd OK"