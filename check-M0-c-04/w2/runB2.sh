#!/usr/bin/env bash
# runB2.sh <mirror name> <id>…: stage B again, WITHOUT --bail (the first stage B stopped at growth.test.ts's first red, which is the
# tree's own red, so it killed nothing). Each mutant in the mirror against the nine other near files, one worker, NEAR's seed,
# its JSON report, log and exit code in D/mut/<id>.B2.*; a finished one is not run again. The mirror's sources are the tree's afterwards.
D=/home/user/maps-scratch/waves/check-M0-c-04
T=/home/user/maps-architecture/plat
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
export PLAT_FUZZ_SEED=720412436
m=$1; shift 1
M=/home/user/maps-scratch/waves/check-M0-c-04/$m/plat
S=packages/layout/test/growth/s5ab; C=packages/layout/test/growth/s5cd
B="$S/later-course.test.ts $S/later-gates.test.ts $S/later-towns.test.ts $S/held.test.ts $S/held-coarse.test.ts $S/held-unit.test.ts $S/growth.test.ts $C/capacity.test.ts $C/reach.test.ts"
for id in "$@"; do
  [ -f "/home/user/maps-scratch/waves/check-M0-c-04/mut/$id.B2.rc" ] && continue
  cp "$T/packages/layout/src/growth/mainRoads.ts" "$M/packages/layout/src/growth/mainRoads.ts"
  cp "$T/packages/layout/src/growth/capacity.ts" "$M/packages/layout/src/growth/capacity.ts"
  if python3 "$D/mut.py" "$id" "$M" > "/home/user/maps-scratch/waves/check-M0-c-04/mut/$id.B2.apply" 2>&1; then
    ( cd "$M" && corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="/home/user/maps-scratch/waves/check-M0-c-04/mut/$id.B2.json" $B > "/home/user/maps-scratch/waves/check-M0-c-04/mut/$id.B2.log" 2>&1; echo $? > "/home/user/maps-scratch/waves/check-M0-c-04/mut/$id.B2.rc" )
  else echo 99 > "/home/user/maps-scratch/waves/check-M0-c-04/mut/$id.B2.rc"; fi
  cp "$T/packages/layout/src/growth/mainRoads.ts" "$M/packages/layout/src/growth/mainRoads.ts"
  cp "$T/packages/layout/src/growth/capacity.ts" "$M/packages/layout/src/growth/capacity.ts"
done
touch "/home/user/maps-scratch/waves/check-M0-c-04/w2/B2-$m.done"
