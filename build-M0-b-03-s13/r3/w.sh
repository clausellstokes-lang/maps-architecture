cd /home/user/maps-architecture/plat
PLAT_FUZZ_SEED=20261225 PLAT_FUZZ_RUNS=10 corepack pnpm exec vitest run --maxWorkers=1 bench/test/plan-first/written-integrated-river.test.ts > /home/user/maps-scratch/waves/build-M0-b-03-s13/r3/w.log 2>&1
echo $? > /home/user/maps-scratch/waves/build-M0-b-03-s13/r3/w.rc
