export PATH=/root/.local/bin:/opt/node24/bin:$PATH; O=/home/user/maps-scratch/batch/check-1
cd /home/user/maps-scratch/batch/mirror-check1-base
corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$O/base-ladders.json packages/testkit/test/ladders > $O/base-ladders.log 2>&1; echo $? > $O/base-ladders.exit
