#!/usr/bin/env bash
# sel.sh: siting/selection.test.ts's source scans (N-190: said red on the base too, for growth/clusters.ts alone), tree then base, one worker.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s20
for side in tree base; do
  if [ "$side" = tree ]; then cd /home/user/maps-architecture/plat || exit 2; else cd "$D/base" || exit 2; fi
  [ -f "$D/sel-$side.rc" ] && continue
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261226 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$D/sel-$side.json" packages/layout/test/siting/selection.test.ts -t 'no source of the package writes' > "$D/sel-$side.log" 2>&1
  echo $? > "$D/sel-$side.rc"
done
touch "$D/sel.done"
