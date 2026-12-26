#!/usr/bin/env bash
# run_mut.sh <mirror: M1|M2|M3> <mutant id ...>: each mutant applied to the mirror, the pins (crossed.test.ts) and legality.test.ts run at one worker,
# the file restored from T. 'control' runs the mirror as it stands; 'base' lays the base's whole file. One log, JSON report and exit code a mutant.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
S=/home/user/maps-scratch/waves/check-M0-c-05/s10
MIR=$1; shift
P=$S/$MIR/plat
T=packages/layout/test/growth/s5cd
export PLAT_FUZZ_SEED=20261226
for id in "$@"; do
  [ -f "$S/m/$id.rc" ] && continue
  if [ "$id" != control ]; then python3 $S/mutants.py apply "$id" "$P" || { echo "apply failed $id" >> $S/m/errors; continue; }; fi
  ( cd "$P" && corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$S/m/$id.json" $T/crossed.test.ts $T/legality.test.ts > "$S/m/$id.log" 2>&1; echo $? > "$S/m/$id.rc" )
  python3 $S/mutants.py restore "$P"
done
