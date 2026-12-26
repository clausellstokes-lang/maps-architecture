#!/bin/bash
N=/home/user/maps-scratch/waves/check-M0-e-03/s6/near
cd /home/user/maps-architecture/plat || exit 9
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
env -u PLAT_FUZZ_RUNS corepack pnpm exec vitest run --maxWorkers=$W --reporter=default --reporter=json --outputFile=$N/near.json packages/site/test/water > $N/near.log 2>&1; echo $? > $N/near.rc
touch $N/done
