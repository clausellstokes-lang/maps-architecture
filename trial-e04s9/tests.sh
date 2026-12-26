#!/usr/bin/env bash
D=/home/user/maps-scratch/waves/trial-e04s9
cd $D/v3/plat || exit 1
PLAT_FUZZ_RUNS=20 PLAT_FUZZ_SEED=20261226 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/districts > $D/tests-all.log 2>&1; echo $? > $D/tests-all.rc
