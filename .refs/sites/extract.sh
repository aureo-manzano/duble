#!/bin/zsh
# extract.sh <slug> — extrai chunks, conta itens, detecta WAF/framework
set -u
slug=$1
dir=/Users/aureomanzano/Documents/duble/.refs/sites/$slug
page=$dir/page.html
echo "===== $slug ====="
echo "-- bytes: $(wc -c < $page)"
# chunks next
grep -oE '/_next/static/chunks/[a-zA-Z0-9._/-]+\.js' $page | sort -u > $dir/chunks.txt
echo "-- chunks next: $(wc -l < $dir/chunks.txt)"
grep -oE '"[^"]*/_next/static/chunks/[^"]*\.js"' $page | tr -d '"' | sort -u >> $dir/chunks.txt
sort -u $dir/chunks.txt -o $dir/chunks.txt
echo "-- chunks (com URL): $(wc -l < $dir/chunks.txt)"
# WAF
echo "-- WAF:"
grep -oiE 'cf-ray|datadome|akamai|x-sucuri|cloudflare|server: *[^"]*' $page | sort | uniq -c | head -5
grep -oiE '<meta name="generator" content="[^"]*"' $page | head -2
# framework
echo "-- framework:"
grep -c '__next_f' $page | xargs echo "  __next_f occurrences:"
grep -c 'self.__next_f.push' $page | xargs echo "  __next_f.push:"
grep -cE 'dataLayer|gtag|googletagmanager' $page | xargs echo "  GA:"
# sinais de catálogo
echo "-- sinais catálogo:"
grep -oiE 'templateName|template_name|"name":"[^"]{2,60}"|videoUrl|video_url|\.mp4' $page | sort | uniq -c | sort -rn | head -10
# headers do site
echo "-- headers:"
for u in $slug; do :; done