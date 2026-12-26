echo $$ > /home/user/maps-scratch/waves/build-M0-a-05-fix-s22/again/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
W=/home/user/maps-scratch/waves/build-M0-a-05-fix-s22
D=/home/user/maps-scratch/waves/build-M0-a-05-fix-s22/again
T=/home/user/maps-architecture/tools
bw() { python3 $T/test_budget.py; }
# 1. LINES 1 and 2 against the old way, full strength, nine more seeds, one worker each
cd $W/final
ground() { [ -f $D/ground/$1.rc ] || { PLAT_FUZZ_SEED=$1 corepack pnpm exec vitest run --silent=false --project kernel --maxWorkers=1 packages/kernel/test/insert/step3-5/clearGround.test.ts > $D/ground/$1.log 2>&1; echo $? > $D/ground/$1.rc; }; }
for t in "5101 -5203 5309" "-5407 5501 7507" "20261013 20261225 -7411"; do for s in $t; do ground $s & done; wait; done
# 2. NEAR, full strength, both projects, at the seed that was red
cd /home/user/maps-architecture
[ -f $D/near.rc ] || { PLAT_FUZZ_SEED=465971183 bash $T/session/near.sh $W/final $D/near $(bw) packages/kernel/test/insert/step3-5 packages/kernel/test/insert/step1-2 > $D/near.log 2>&1; echo $? > $D/near.rc; }
# 3. LINE 5 (v)
cd $W/final
[ -f $D/v.rc ] || { PLAT_FUZZ_SEED=1798215468 PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --project testkit --maxWorkers=1 packages/testkit/test/kernel/arr-booleans-buffers/agreement-buffer.test.ts > $D/v.log 2>&1; echo $? > $D/v.rc; }
# 4. the tests that read sources from disk
[ -f $D/scan.rc ] || { PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=$(bw) --reporter=default --reporter=json --outputFile=$D/scan.json $(cat $D/scan.files) > $D/scan.log 2>&1; echo $? > $D/scan.rc; }
# 5. the undo oracle
[ -f $D/undo.rc ] || { PLAT_UNDO_ORACLE=1 PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --project kernel --maxWorkers=$(bw) packages/kernel/test/insert/step3-5 packages/kernel/test/tx/door.test.ts packages/kernel/test/tx/write-door.test.ts > $D/undo.log 2>&1; echo $? > $D/undo.rc; }
# 6. six seeds of the census on the final source
cd $D/census-src
cens() { o=$D/census/$1; [ -f $o.rc ] || { rm -f "${o:?}".counts "${o:?}".cert; PLAT_FUZZ_SEED=$1 PLAT_FUZZ_COUNTS=$o.counts PLAT_FUZZ_CERTIFICATES=$o.cert corepack pnpm exec vitest run --project kernel --maxWorkers=1 packages/kernel/test/insert/step3-5/bfuzz.test.ts packages/kernel/test/insert/step3-5/fidelity.test.ts > $o.log 2>&1; echo $? > $o.rc; }; }
for t in "5501 7507 -7411" "20261013 -6203 5101"; do for s in $t; do cens $s & done; wait; done
# 7. the towns
town() { [ -f $D/towns/$1.rc ] || { cd $W/$2; PLAT_FORM=$5 corepack pnpm exec tsx --conditions=plat-source $W/dev/town.mts $W/$2 $3 $4 $D/towns/$1 > $D/towns/$1.log 2>&1; echo $? > $D/towns/$1.rc; }; }
town fusion-3-tree final-q fusion 3 & town integrated-4-tree final-q integrated 4 & town integrated-751-tree final-q integrated 751 & wait
# 8. RELATED at 1 000
cd /home/user/maps-architecture
[ -f $D/related.rc ] || { PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 bash $T/session/near.sh $W/final $D/related $(bw) $(cat $D/related.files) > $D/related.log 2>&1; echo $? > $D/related.rc; }
# 9. the bands' ladder at full strength
cd $W/final
[ -f $D/ladder.rc ] || { corepack pnpm exec vitest run --project kernel --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/ladder.json packages/kernel/test/arr/bands/ladderfuzz.test.ts > $D/ladder.log 2>&1; echo $? > $D/ladder.rc; }
touch /home/user/maps-scratch/waves/build-M0-a-05-fix-s22/again/chain.done
