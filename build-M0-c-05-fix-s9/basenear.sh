D=/home/user/maps-scratch/waves/build-M0-c-05-fix-s9
cd $D/base/plat
T=packages/layout/test/growth/s5cd
corepack pnpm exec vitest run --maxWorkers=1 --reporter=json --outputFile=$D/basenear.json $T/capacity.test.ts $T/draws.test.ts $T/seeds.test.ts $T/city.test.ts $T/rim.test.ts $T/trim.test.ts packages/testkit/test/layout/growth-s5cd/intermediates.test.ts bench/test/fusion/derive.test.ts > $D/basenear.log 2>&1
echo $? > $D/basenear.rc
