#!/usr/bin/env bash
# probe.sh <plat dir, absolute: the tree or a mirror of it> <probe name without .ts> [its arguments]
# Bundles the probe over the SOURCES of that plat (no build needed) and runs it. In a probe `@@` stands for the plat dir.
# The bundle goes to $OUT (default /tmp/named-towns), one file a tree and probe, so probes of two trees may run side by side.
set -u
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=$(cd "$(dirname "$0")" && pwd); R=$1; N=$2; shift 2
OUT=${OUT:-/tmp/named-towns}; mkdir -p "$OUT"
T="$OUT/$(echo "$R" | tr -c 'A-Za-z0-9\n' '-')-$N"
sed "s#@@#$R#g" "$D/$N.ts" > "$T.ts"
"$R/node_modules/.bin/esbuild" "$T.ts" --bundle --platform=node --format=esm --conditions=plat-source --log-level=error \
  --banner:js="import{createRequire}from'node:module';const require=createRequire(import.meta.url);" --outfile="$T.mjs" && node "$T.mjs" "$@"
