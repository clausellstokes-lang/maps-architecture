#!/usr/bin/env bash
cd $1; PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=20261226 timeout 3000 corepack pnpm exec vitest run $3 --maxWorkers=1 --reporter=json --outputFile=/home/user/maps-scratch/waves/trial-s12/$2.json > /home/user/maps-scratch/waves/trial-s12/logs/$2.log 2>&1; echo "exit $?" >> /home/user/maps-scratch/waves/trial-s12/logs/$2.log
