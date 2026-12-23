#!/bin/bash
# mutrun.sh <mutant id>: takes a free mirror (m1 m2 m3, by lock dir), applies the mutant, runs the pin file at one worker,
# keeps log / JSON / exit code in S/mut, restores the pristine sources and proves it with cmp. Re-entrant by the .rc.
S=/home/user/maps-scratch/waves/check-M0-e-02/s6
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
id=$1; FILES=${MUT_FILES:-packages/site/test/hydro/widths.test.ts}; TAG=${MUT_TAG:-}
[ -e $S/mut/$id$TAG.rc ] && exit 0
m=""; until [ -n "$m" ]; do for c in m1 m2 m3; do if mkdir $S/mut/lock-$c 2>/dev/null; then m=$c; break; fi; done; [ -n "$m" ] || sleep 2; done
P=$S/$m/plat
python3 $S/mutants.py $P $id > $S/mut/$id$TAG.log 2>&1 || { echo 97 > $S/mut/$id$TAG.rc; rmdir $S/mut/lock-$m; exit 0; }
( cd $P && PLAT_FUZZ_SEED=${MUT_SEED:-1223202601} corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$S/mut/$id$TAG.json $FILES >> $S/mut/$id$TAG.log 2>&1 ); rc=$?
for f in index.ts params.ts strategy.ts; do cp $S/pristine/$f $P/packages/site/src/hydro/$f; cmp $S/pristine/$f $P/packages/site/src/hydro/$f || rc=98; done
echo "restored $m" >> $S/mut/$id$TAG.log
echo $rc > $S/mut/$id$TAG.rc; rmdir $S/mut/lock-$m
