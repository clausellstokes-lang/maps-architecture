cd /home/user/maps-architecture/plat
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=2 --reporter=json --outputFile=/home/user/maps-scratch/waves/build-M0-b-03-s13/r1/b.json bench/test/bentcut bench/test/fusion bench/test/determinism bench/test/bentcut-ng bench/test/fusion-ng bench/test/plan-first/switched.test.ts bench/test/plan-first/town-fusion.test.ts > /home/user/maps-scratch/waves/build-M0-b-03-s13/r1/b.log 2>&1
echo $? > /home/user/maps-scratch/waves/build-M0-b-03-s13/r1/b.rc
touch /home/user/maps-scratch/waves/build-M0-b-03-s13/r1/done2
