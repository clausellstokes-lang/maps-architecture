D=/home/user/maps-scratch/waves/build-M0-c-01-s11; R=/home/user/maps-architecture
cd $R; bash tools/session/near.sh $R/plat $D/near 3 packages/layout/test/siting packages/tables/test > $D/near.out 2>&1; echo $? > $D/near.rc
cd $R/plat; PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=2 --reporter=json --outputFile=$D/t/scan1000.json $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/siting) packages/layout/test/siting/selection.test.ts packages/layout/test/siting/one-selection.test.ts > $D/scan1000.log 2>&1; echo $? > $D/scan1000.rc
cd $R; PLAT_FUZZ_SEED=326566654 PLAT_FUZZ_RUNS=10 bash tools/session/near.sh $R/plat $D/near10 3 packages/layout/test/enceinte packages/layout/test/backbone packages/layout/test/growth packages/layout/test/pipeline > $D/near10.out 2>&1; echo $? > $D/near10.rc
touch $D/gates1.done
