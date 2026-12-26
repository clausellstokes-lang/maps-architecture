cd /home/user/maps-architecture/plat
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=3 --reporter=json --outputFile=/home/user/maps-scratch/waves/build-M0-b-03-s13/r1/a.json packages/layout/test/infill packages/layout/test/fields packages/layout/test/pipeline packages/model packages/kernel/test/num packages/testkit/test/ladders packages/testkit/test/layout/infill-fabric packages/testkit/test/edge/repins.test.ts > /home/user/maps-scratch/waves/build-M0-b-03-s13/r1/a.log 2>&1
echo $? > /home/user/maps-scratch/waves/build-M0-b-03-s13/r1/a.rc
touch /home/user/maps-scratch/waves/build-M0-b-03-s13/r1/done
