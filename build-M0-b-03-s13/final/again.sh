cd /home/user/maps-architecture/plat
N=/home/user/maps-scratch/waves/build-M0-b-03-s13/final/near/bench_test_plan-first_town-integrated-river
PLAT_FUZZ_SEED=2026122513 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$N.json bench/test/plan-first/town-integrated-river.test.ts > $N.log 2>&1
echo $? > $N.rc
