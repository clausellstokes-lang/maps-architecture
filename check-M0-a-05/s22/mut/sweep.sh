#!/usr/bin/env bash
# sweep.sh <K> : every mutant of mut.py that has no .rc yet, K at a time, each in its own mirror (m1, m2) at one worker, against
# ITS LINE's kill set (mut.py --kill) at PLAT_FUZZ_RUNS=1000, seed 20261226, project kernel. rc 0 = SURVIVED, 1 = KILLED,
# 124 = hung (killed). The three sources are copied from the pristine mirror m0 before and after every mutant.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
export D=/home/user/maps-scratch/waves/check-M0-a-05/s22
export FILES="src/insert/insertChain.ts src/insert/snapRound.ts src/insert/rewalk.ts"
one() {
  local id=$1 M=$D/m$(( ${SLOT:-0} + 1 ))/plat rc f
  [ -f "$D/mut/$id.rc" ] && return 0
  for f in $FILES; do cp "$D/m0/plat/packages/kernel/$f" "$M/packages/kernel/$f"; done
  if python3 "$D/mut/mut.py" "$M" "$id" > "$D/mut/$id.apply" 2>&1; then
    # shellcheck disable=SC2046
    ( cd "$M" && PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261226 timeout 1500 corepack pnpm exec vitest run --project kernel --maxWorkers=1 --reporter=default --reporter=json --outputFile="$D/mut/$id.json" $(python3 "$D/mut/mut.py" --kill "$id") > "$D/mut/$id.log" 2>&1 ); rc=$?
  else rc=apply-failed; fi
  for f in $FILES; do cp "$D/m0/plat/packages/kernel/$f" "$M/packages/kernel/$f"; done
  echo "$rc" > "$D/mut/$id.rc"
}
export -f one
python3 "$D/mut/mut.py" --list | tr ' ' '\n' | xargs -P "${1:-2}" --process-slot-var=SLOT -I{} bash -c 'one {}'
python3 "$D/mut/table.py" > "$D/mut/table.txt"
