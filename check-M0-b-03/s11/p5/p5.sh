#!/usr/bin/env bash
# p5.sh: probe P5 in mirror3, pristine and with mutant M3c, one process at one worker; mirror3 restored at the end
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-b-03/s11
until [ -e $D/mirror3.done ]; do sleep 5; done
python3 $D/mutants.py $D/mirror3 restore > $D/p5/restore-0.txt 2>&1
cp $D/probes/zz-probe-seed.test.ts $D/mirror3/bench/test/plan-first/
cd $D/mirror3 || exit 2
T=fusion:87:0:c,integrated:10:0:c,fusion:3:1:t,integrated:4:0:t
for v in pristine M3c; do
  [ -f $D/p5/$v.rc ] && continue
  if [ $v = M3c ]; then python3 $D/mutants.py $D/mirror3 apply M3c > $D/p5/apply.txt 2>&1 || { echo NOAPPLY > $D/p5/$v.rc; continue; }; fi
  PROBE_TOWNS=$T PROBE_OUT=$D/p5/$v.json corepack pnpm exec vitest run --maxWorkers=1 --silent=false bench/test/plan-first/zz-probe-seed.test.ts > $D/p5/$v.log 2>&1; echo $? > $D/p5/$v.rc
done
python3 $D/mutants.py $D/mirror3 restore > $D/p5/restore-1.txt 2>&1
touch $D/p5/p5.done
