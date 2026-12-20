#!/bin/zsh
# fetch.sh <slug> <base-url>
# Salva page.html com retry 1x. Se falhar, tenta /templates e registra no notes.
set -u
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36'
slug=$1
base=$2
dir=/Users/aureomanzano/Documents/duble/.refs/sites/$slug
mkdir -p $dir
fetch() {
  curl -fsSL --max-time 40 -A "$UA" -L "$1" -o "$dir/$2"
}
echo "== $slug: $base =="
if fetch "$base" page.html; then
  echo "page.html OK: $base ($(wc -c < $dir/page.html) bytes)"
else
  echo "page.html FALHOU em $base; tentando /templates"
  echo "REDIRECT-FALLBACK: root falhou; usado ${base%/}/templates" > $dir/note-fallback.txt
  if fetch "${base%/}/templates" page.html; then
    echo "page.html OK via /templates ($(wc -c < $dir/page.html) bytes)"
  else
    echo "page.html FALHOU via /templates tambem"
  fi
fi