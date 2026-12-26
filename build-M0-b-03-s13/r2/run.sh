cd /home/user/maps-architecture/plat
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=2 --reporter=json --outputFile=/home/user/maps-scratch/waves/build-M0-b-03-s13/r2/a.json bench/test/bentcut/fcut.test.ts bench/test/bentcut/signature.test.ts bench/test/fusion/derive.test.ts bench/test/fusion/drift.test.ts bench/test/fusion/hausdorff.test.ts > /home/user/maps-scratch/waves/build-M0-b-03-s13/r2/a.log 2>&1
echo $? > /home/user/maps-scratch/waves/build-M0-b-03-s13/r2/a.rc; touch /home/user/maps-scratch/waves/build-M0-b-03-s13/r2/done
