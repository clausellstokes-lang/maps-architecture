#!/usr/bin/env bash
# survivors.sh : each mutant the sweep left alive (rc 0) once more in mirror m1, one at a time: first the own-point family at
# FULL strength (10^4, seed 20261225) -> <id>.full.rc; if still alive the whole step3-5 folder, the faces loan's two files and
# tx/shape + removals at PLAT_FUZZ_RUNS=1000 -> <id>.wide.rc. rc 0 = still alive.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-a-05/s21; M=$D/m1/plat
FILES="src/insert/insertChain.ts src/insert/snapRound.ts src/insert/stretch.ts src/tx/relevel.ts test/insert/step3-5/shapeOracle.ts"
for rcf in "$D"/mut/m*.rc; do
  id=$(basename "$rcf" .rc); case "$id" in *.full|*.wide) continue;; esac
  [ "$(cat "$rcf")" = 0 ] || continue
  for f in $FILES; do cp "$D/m0/plat/packages/kernel/$f" "$M/packages/kernel/$f"; done
  python3 "$D/mut/mut.py" "$M" "$id" > /dev/null || continue
  if [ ! -f "$D/mut/$id.full.rc" ]; then
    ( cd "$M" && PLAT_FUZZ_SEED=20261225 timeout 2400 corepack pnpm exec vitest run --project kernel --maxWorkers=1 packages/kernel/test/insert/step3-5/ownPoint.fuzz.test.ts > "$D/mut/$id.full.log" 2>&1 ); echo $? > "$D/mut/$id.full.rc"
  fi
  if [ "$(cat "$D/mut/$id.full.rc")" = 0 ] && [ ! -f "$D/mut/$id.wide.rc" ]; then
    ( cd "$M" && PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 timeout 3000 corepack pnpm exec vitest run --project kernel --maxWorkers=1 --reporter=default --reporter=json --outputFile="$D/mut/$id.wide.json" packages/kernel/test/insert/step3-5 packages/kernel/test/faces/netRecord.test.ts packages/kernel/test/faces/loadSubdivision.fuzz.test.ts packages/kernel/test/tx/shape.test.ts packages/kernel/test/tx/removals.test.ts > "$D/mut/$id.wide.log" 2>&1 ); echo $? > "$D/mut/$id.wide.rc"
  fi
  for f in $FILES; do cp "$D/m0/plat/packages/kernel/$f" "$M/packages/kernel/$f"; done
done
for f in $FILES; do cp "$D/m0/plat/packages/kernel/$f" "$M/packages/kernel/$f"; done
