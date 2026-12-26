export PATH=/root/.local/bin:/opt/node24/bin:$PATH
O=/home/user/maps-scratch/batch/check-2
until [ -s $O/near.out ]; do sleep 5; done
cd /home/user/maps-scratch/batch/mirror-check2 && corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/siting/zz-probe.test.ts > $O/probe.log 2>&1; echo $? > $O/probe.exit
