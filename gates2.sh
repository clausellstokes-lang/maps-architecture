D=/home/user/maps-scratch/waves/build-M0-c-01-s11; R=/home/user/maps-architecture
cd $R; bash tools/session/near.sh $R/plat $D/near3 3 packages/layout/test/siting packages/tables/test > $D/near3.out 2>&1; echo $? > $D/near3.rc
cd $R/plat; PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=2 --reporter=json --outputFile=$D/t/scan1000b.json $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/siting) packages/layout/test/siting/selection.test.ts packages/layout/test/siting/one-selection.test.ts > $D/scan1000b.log 2>&1; echo $? > $D/scan1000b.rc
cd $R; PLAT_FUZZ_SEED=326566654 PLAT_FUZZ_RUNS=10 bash tools/session/near.sh $R/plat $D/near10b 3 packages/layout/test/enceinte packages/layout/test/backbone packages/layout/test/growth packages/layout/test/pipeline > $D/near10b.out 2>&1; echo $? > $D/near10b.rc
touch $D/gates2.done
