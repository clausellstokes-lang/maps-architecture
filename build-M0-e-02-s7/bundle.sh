#!/bin/bash
# bundle.sh <template without .tpl> <tag> <plat tree>
set -eu
D=/home/user/maps-scratch/waves/build-M0-e-02-s7
sed "s#@@TREE@@#$3#g" "$D/$1.tpl" > "$D/$1-$2.mts"
cd "$3"
export NODE_PATH=$PWD/node_modules:$PWD/bench/node_modules:$PWD/packages/layout/node_modules
node_modules/.bin/esbuild "$D/$1-$2.mts" --bundle --platform=node --format=esm --conditions=plat-source --outfile="$D/$1-$2.mjs" --log-level=warning --banner:js="import{createRequire as __cr}from'node:module';const require=__cr(import.meta.url);"
