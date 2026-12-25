# the new tests on the base's sources: every pin named red must be red here
D=/home/user/maps-scratch/waves/M0-c-03-s6; P=/home/user/maps-scratch/waves/selfcheck-build-M0-c-03-fix-s6/b/plat; X=packages/layout/src/backbone
for f in graph commit stage types; do cp $D/base/plat/$X/$f.ts $P/$X/$f.ts; done
cd $P; PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261223 timeout -s KILL 900 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/mut/BASE.json packages/layout/test/backbone/{graph,commit,stage,frame}.test.ts packages/layout/test/enceinte/bend.test.ts > $D/mut/BASE.log 2>&1; echo $? > $D/mut/BASE.rc
for f in graph commit stage types; do cp /home/user/maps-architecture/plat/$X/$f.ts $P/$X/$f.ts; cmp $P/$X/$f.ts /home/user/maps-architecture/plat/$X/$f.ts; done
