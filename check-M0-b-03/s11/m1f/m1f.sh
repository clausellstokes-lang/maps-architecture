#!/usr/bin/env bash
# m1f.sh: mutant M1f (portalIndex taken back after a refused candidate) against the WHOLE of line 1's town pins that have
# portals (stage 2 of the chain runs seeds 1-4 and 1-3 only), in mirror3, one process at one worker; mirror3 restored at the end
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-b-03/s11
B=bench/test/plan-first
cd $D/mirror3 || exit 2
python3 $D/mutants.py $D/mirror3 apply M1f > $D/m1f/apply.txt 2>&1 || { echo NOAPPLY > $D/m1f/whole.rc; touch $D/m1f/m1f.done; exit 0; }
for f in ladder-integrated ladder-integrated-river; do
  [ -f $D/m1f/$f.rc ] && continue
  corepack pnpm exec vitest run --maxWorkers=1 --silent=false --reporter=default --reporter=json --outputFile=$D/m1f/$f.json $B/$f.test.ts > $D/m1f/$f.log 2>&1; echo $? > $D/m1f/$f.rc
done
python3 $D/mutants.py $D/mirror3 restore > $D/m1f/restore.txt 2>&1
touch $D/m1f/m1f.done
