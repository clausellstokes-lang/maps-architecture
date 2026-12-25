#!/bin/bash
# run.sh <mirror name> <id>... : each mutant in the mirror, one worker, its log and exit code in S/mut/out; the mirror restored after each
S=/home/user/maps-scratch/waves/check-M0-a-06/s14
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
M=$1; shift; P=$S/$M/plat; mkdir -p $S/mut/out; cd $P || exit 2
for id in "$@"; do
  [ -f $S/mut/out/$id.rc ] && continue
  T=$(python3 $S/mut/mutants.py $P $id) || { echo "apply failed" > $S/mut/out/$id.log; echo 99 > $S/mut/out/$id.rc; continue; }
  # shellcheck disable=SC2086
  corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$S/mut/out/$id.json $T > $S/mut/out/$id.log 2>&1
  echo $? > $S/mut/out/$id.rc
  python3 $S/mut/mutants.py $P restore
done
