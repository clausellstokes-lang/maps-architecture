#!/usr/bin/env bash
# bundle.sh <tag> <plat tree>: s1lay-<tag>.mjs against that tree's sources as they stand
set -eu
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
C=/home/user/maps-scratch/waves/hx; tag=${1:?}; tree=${2:?}; src=${3:-s1lay}
sed "s#@@TREE@@#$tree#g" $C/$src.tpl > "$C/$src-$tag.mts"
cd "$tree"
export NODE_PATH=$PWD/node_modules:$PWD/bench/node_modules:$PWD/packages/layout/node_modules
node_modules/.bin/esbuild "$C/$src-$tag.mts" --bundle --platform=node --format=esm --conditions=plat-source --outfile="$C/$src-$tag.mjs" --log-level=warning --banner:js="import{createRequire as __cr}from'node:module';const require=__cr(import.meta.url);"
