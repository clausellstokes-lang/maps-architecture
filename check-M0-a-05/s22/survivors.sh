#!/usr/bin/env bash
# survivors.sh : each mutant the sweep left alive (rc 0) once more in mirror m1, one at a time: first its kill set at FULL
# strength (10^4, seed 20261226) -> <id>.full.rc; if still alive the whole step3-5 folder with the checker's own family
# (zzProbeS22a, 600 sets) at PLAT_FUZZ_RUNS=1000, seed 5150117 -> <id>.wide.rc. rc 0 = still alive.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-a-05/s22; M=$D/m1/plat
FILES="src/insert/insertChain.ts src/insert/snapRound.ts src/insert/rewalk.ts"
cp "$D/probes/zzProbeS22a.test.ts" "$M/packages/kernel/test/insert/step3-5/zzProbeS22a.test.ts"
for id in $(python3 "$D/mut/mut.py" --list); do
  [ "$(cat "$D/mut/$id.rc" 2>/dev/null)" = 0 ] || continue
  for f in $FILES; do cp "$D/m0/plat/packages/kernel/$f" "$M/packages/kernel/$f"; done
  python3 "$D/mut/mut.py" "$M" "$id" > /dev/null || continue
  if [ ! -f "$D/mut/$id.full.rc" ]; then
    # shellcheck disable=SC2046
    ( cd "$M" && PLAT_FUZZ_SEED=20261226 timeout 3000 corepack pnpm exec vitest run --project kernel --maxWorkers=1 --reporter=default --reporter=json --outputFile="$D/mut/$id.full.json" $(python3 "$D/mut/mut.py" --kill "$id") > "$D/mut/$id.full.log" 2>&1 ); echo $? > "$D/mut/$id.full.rc"
  fi
  if [ "$(cat "$D/mut/$id.full.rc")" = 0 ] && [ ! -f "$D/mut/$id.wide.rc" ]; then
    ( cd "$M" && PROBE_RUNS=600 PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=5150117 timeout 3000 corepack pnpm exec vitest run --project kernel --maxWorkers=1 --reporter=default --reporter=json --outputFile="$D/mut/$id.wide.json" packages/kernel/test/insert/step3-5 > "$D/mut/$id.wide.log" 2>&1 ); echo $? > "$D/mut/$id.wide.rc"
  fi
  for f in $FILES; do cp "$D/m0/plat/packages/kernel/$f" "$M/packages/kernel/$f"; done
done
for f in $FILES; do cp "$D/m0/plat/packages/kernel/$f" "$M/packages/kernel/$f"; done
python3 "$D/mut/table.py" > "$D/mut/table.txt"
