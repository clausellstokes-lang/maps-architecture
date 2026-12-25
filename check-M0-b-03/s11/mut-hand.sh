#!/usr/bin/env bash
# mut-hand.sh <mirror> <tag> <ids...>: each source mutant against the five hand tests of layout/test/infill/plan, in its mirror, one worker
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-b-03/s11
MIR=$1; TAG=$2; shift 2
cd $MIR || exit 2
H=packages/layout/test/infill/plan
for id in "$@"; do
  [ -f $D/mut/$id.hand.rc ] && continue
  python3 $D/mutants.py $MIR apply $id > $D/mut/$id.apply 2>&1 || { echo NOAPPLY > $D/mut/$id.hand.rc; continue; }
  corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/mut/$id.hand.json $H/ladder.test.ts $H/groups.test.ts $H/judge.test.ts $H/refused.test.ts $H/town.test.ts > $D/mut/$id.hand.log 2>&1; echo $? > $D/mut/$id.hand.rc
done
python3 $D/mutants.py $MIR restore > $D/mut/restore-hand-$TAG.txt 2>&1
touch $D/mut/hand-$TAG.done
