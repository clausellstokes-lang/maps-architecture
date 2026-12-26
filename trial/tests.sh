#!/usr/bin/env bash
# tests.sh <plat dir> <out name> <paths...>: vitest at 10 runs, one worker, JSON beside the log
export PATH=/root/.local/bin:/opt/node24/bin:$PATH PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=${SEED:-326566654}
T=/home/user/maps-scratch/waves/trial; d=$1; o=$T/$2; shift 2; cd $d
node node_modules/vitest/vitest.mjs run "$@" --maxWorkers=1 --reporter=json --outputFile=$o.json > $o.log 2>&1; echo $? > $o.done
