#!/usr/bin/env bash
# restore-check-s6.sh : puts the paused closing check of M0-e-03 S6 back where its scripts look for it and makes its two mirrors.
# Before it: plat/ installed and built (Node 24.12.0), standing as round S6 landed (S9 not yet built).
set -eu
R=/home/user/maps-architecture; W=${WAVES:-/home/user/maps-scratch/waves}; D=$W/check-M0-e-03/s6
mkdir -p "$W"; tar -xJf "$R/docs/validation/rivers-2026-12-26/saved/check-s6.tar.xz" -C "$W"
[ -d "$D/mT" ] || { cp -a "$R/plat" "$D/mT"; mkdir -p "$D/mT/packages/site/test/zzprobe"
  cp "$D/probes/zz-hand.test.ts" "$D/probes/zz-fam.test.ts" "$D/mT/packages/site/test/zzprobe/"; cp "$D/probes/zz-census.test.ts" "$D/mT/bench/test/site/"; }
[ -d "$D/mB" ] || { cp -a "$D/mT" "$D/mB"
  rm "$D/mB/packages/site/test/water/hardening-s6.test.ts" "$D/mB/packages/site/test/water/fixtures/s6-barb.json"
  cp -a "$D/base-water/src/." "$D/mB/packages/site/src/water/"; cp -a "$D/base-water/test/." "$D/mB/packages/site/test/water/"; }
echo "restored $D: $(ls "$D/chain" | grep -c '\.rc$') finished parts, $(cat "$D"/store/census-T-*.jsonl | wc -l) of 4000 rivers of the tree's count"
