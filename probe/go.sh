#!/usr/bin/env bash
# go.sh <probe.ts> [args]: bundles the probe over the tree's sources and runs it.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
P=/home/user/maps-scratch/batch/probe
n=$(basename "$1" .ts); shift
/home/user/maps-architecture/plat/node_modules/.bin/esbuild "$P/$n.ts" --bundle --platform=node --format=esm --conditions=plat-source --log-level=error --banner:js="import{createRequire}from'node:module';const require=createRequire(import.meta.url);" --outfile="$P/out/$n.mjs" && node "$P/out/$n.mjs" "$@"
