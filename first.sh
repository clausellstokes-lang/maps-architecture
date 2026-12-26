export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/maps-architecture/plat
S=packages/layout/test/siting
corepack pnpm exec vitest run --maxWorkers=3 --reporter=json --outputFile=/home/user/maps-scratch/batch/logs/first.json $S/course.test.ts $S/decks.test.ts $S/stage-edge.test.ts $S/picks.test.ts $S/wide.test.ts $S/selection.test.ts $S/radius.test.ts $S/fwall.test.ts $S/span-water.test.ts $S/rounded.test.ts $S/moved-gates.test.ts $S/levelset.test.ts $S/land.test.ts $S/gates.test.ts packages/testkit/test/ladders/rungs-river.test.ts > /home/user/maps-scratch/batch/logs/first.log 2>&1
echo $? > /home/user/maps-scratch/batch/logs/first.exit
