#!/usr/bin/env bash
# go.sh <root plat> <probe name> [args]
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
P=/home/user/maps-scratch/batch/check-1/probe; R=$1; n=$2; shift 2
tag=$(basename "$R")-$n
sed "s#@@#$R#g" "$P/$n.ts" > "$P/out/$tag.ts"
"$R/node_modules/.bin/esbuild" "$P/out/$tag.ts" --bundle --platform=node --format=esm --conditions=plat-source --log-level=error --banner:js="import{createRequire}from'node:module';const require=createRequire(import.meta.url);" --outfile="$P/out/$tag.mjs" && node "$P/out/$tag.mjs" "$@"
