D=/home/user/maps-scratch/waves/build-M0-c-01-s11; cd /home/user/maps-architecture/plat
corepack pnpm install --frozen-lockfile > $D/t/install.log 2>&1; echo $? > $D/t/install.rc
corepack pnpm lint > $D/t/lint.log 2>&1; echo $? > $D/t/lint.rc
corepack pnpm build > $D/t/build.log 2>&1; echo $? > $D/t/build.rc
PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=3 --reporter=json --outputFile=$D/t/scan1000c.json $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/siting) packages/layout/test/siting/selection.test.ts packages/layout/test/siting/one-selection.test.ts > $D/scan1000c.log 2>&1; echo $? > $D/scan1000c.rc
touch $D/gates3.done
