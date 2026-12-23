#!/bin/bash
# bundle.sh <plat dir> <in.mts with TREE/ paths> <out.mjs>: the probe bundled from that tree's sources (plat-source condition)
S=/home/user/maps-scratch/waves/check-M0-e-02/s6
t=$(mktemp -d $S/tmp.XXXX); sed "s#TREE/#$1/#g" "$2" > "$t/p.mts"; cd "$1" && node_modules/.pnpm/esbuild@0.28.2/node_modules/esbuild/bin/esbuild "$t/p.mts" --bundle --platform=node --format=esm --conditions=plat-source --outfile="$3" --log-level=error --banner:js="import{createRequire as __c}from'module';const require=__c(import.meta.url);"; r=$?; rm -rf "$t"; exit $r
