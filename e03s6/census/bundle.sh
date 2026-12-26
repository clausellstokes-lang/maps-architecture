#!/usr/bin/env bash
# bundle.sh <tag> <plat tree> : census-<tag>.mjs and small-<tag>.mjs against that tree's sources as they stand
set -eu
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
C=/home/user/maps-scratch/waves/e03s6/census; tag=${1:?}; tree=${2:?}
sed "s#@@TREE@@#$tree#g" $C/census.tpl > "$C/census-$tag.mts"
sed "s#@@TREE@@#$tree#g; s#@@SUP@@#$C/support-$tag.ts#" $C/small.tpl > "$C/small-$tag.mts"
sed "s#@@TREE@@#$tree#g" $C/small-support.tpl > "$C/support-$tag.ts"
cd "$tree"
export NODE_PATH=$PWD/node_modules:$PWD/bench/node_modules:$PWD/packages/layout/node_modules
for k in census small; do node_modules/esbuild/bin/esbuild "$C/$k-$tag.mts" --bundle --platform=node --format=esm --conditions=plat-source --outfile="$C/$k-$tag.mjs" --log-level=warning --banner:js="import{createRequire as __cr}from'node:module';const require=__cr(import.meta.url);"; done
