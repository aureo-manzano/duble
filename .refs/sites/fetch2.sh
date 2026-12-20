#!/bin/zsh
# fetch2.sh <slug> <base-url> — tenta /templates se o root não expor catálogo
set -u
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36'
slug=$1
base=$2
dir=/Users/aureomanzano/Documents/duble/.refs/sites/$slug
grep -qiE 'template' $dir/page.html && [ $(wc -c < $dir/page.html) -gt 50000 ] || true
# conta "template" no HTML
n=$(grep -oi 'template' $dir/page.html | wc -l | tr -d ' ')
echo "== $slug root: $n hits de 'template' =="
if [ "$n" -lt 10 ]; then
  echo "poucos hits; tentando /templates"
  if curl -fsSL --max-time 40 -A "$UA" -L "${base%/}/templates" -o $dir/page.html; then
    n2=$(grep -oi 'template' $dir/page.html | wc -l | tr -d ' ')
    echo "== $slug via /templates: $n2 hits; $(wc -c < $dir/page.html) bytes"
  fi
else
  echo "root parece expor catálogo; mantendo page.html do root"
fi