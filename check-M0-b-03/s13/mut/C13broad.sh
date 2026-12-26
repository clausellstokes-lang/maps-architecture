export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-b-03/s13
cd $D/m4
corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/mut/C13.broad.json packages/testkit/test/ladders packages/testkit/test/layout/infill-fabric packages/testkit/test/edge/repins.test.ts packages/layout/test/infill/fabric packages/layout/test/infill/plan bench/test/plan-first/switched.test.ts bench/test/bentcut bench/test/ladder-coverage bench/test/fusion > $D/mut/C13.broad.log 2>&1; echo $? > $D/mut/C13.broad.rc
touch $D/mut/C13.broad.done
