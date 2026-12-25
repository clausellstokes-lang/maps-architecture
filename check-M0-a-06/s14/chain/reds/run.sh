#!/bin/bash
# run.sh <name> <plat dir> <test file> : one file alone, one worker, RELATED's strength and seed
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-a-06/s14/chain/reds
[ -f $D/$1.rc ] && exit 0
cd $2 || exit 2
PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=77031 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/$1.json $3 > $D/$1.log 2>&1; echo $? > $D/$1.rc
