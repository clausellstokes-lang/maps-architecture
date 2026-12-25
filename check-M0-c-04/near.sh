#!/usr/bin/env bash
echo $$ > /home/user/maps-scratch/waves/check-M0-c-04/near.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/maps-architecture
bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/check-M0-c-04/near 3 packages/layout/test/growth/s5ab packages/layout/test/growth/s5cd/ribbon.test.ts > /home/user/maps-scratch/waves/check-M0-c-04/near.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-04/near.rc
cd /home/user/maps-architecture/plat
PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=$(cat /home/user/maps-scratch/waves/check-M0-c-04/near/seed) corepack pnpm exec vitest run --maxWorkers=3 $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/growth) > /home/user/maps-scratch/waves/check-M0-c-04/scantests.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-04/scantests.rc
touch /home/user/maps-scratch/waves/check-M0-c-04/near.done
