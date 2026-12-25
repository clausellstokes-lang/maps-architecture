#!/usr/bin/env bash
# every source mutant against the layout hand test, in the mirror, one at a time, one worker
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-b-03/s10
cd $D/mirror || exit 2
for id in $(python3 $D/mutants.py ids); do
  case $id in H*) continue;; esac
  [ -f $D/mut/$id.hand.rc ] && continue
  python3 $D/mutants.py apply $id > $D/mut/$id.apply 2>&1 || { echo NOAPPLY > $D/mut/$id.hand.rc; continue; }
  corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/infill/plan/town.test.ts > $D/mut/$id.hand.log 2>&1; echo $? > $D/mut/$id.hand.rc
done
python3 $D/mutants.py restore > $D/mut/restore-hand.txt 2>&1
touch $D/mut/hand.done
