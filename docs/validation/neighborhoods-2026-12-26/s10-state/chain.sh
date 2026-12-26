echo $$ > /home/user/maps-scratch/waves/build-e04s10/chain.pid
S=/home/user/maps-scratch/waves/build-e04s10; R=/home/user/maps-architecture; P=/home/user/maps-architecture/plat
until [ -e $S/mut.done ]; do sleep 5; done
cd $R
if [ ! -e $S/near10.rc ]; then PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash tools/session/near.sh $P $S/near10 1 packages/layout/test/districts packages/layout/test/pipeline packages/testkit/test/layout/districts > $S/near10.log 2>&1; echo $? > $S/near10.rc; fi
if [ ! -e $S/scan.rc ]; then cd $P; PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=779804154 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$S/scan.json $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test) > $S/scan.log 2>&1; echo $? > $S/scan.rc; cd $R; fi
if [ ! -e $S/near.rc ]; then bash tools/session/near.sh $P $S/near 1 packages/layout/test/districts packages/layout/test/pipeline packages/testkit/test/layout/districts > $S/near.log 2>&1; echo $? > $S/near.rc; fi
touch $S/chain.done
