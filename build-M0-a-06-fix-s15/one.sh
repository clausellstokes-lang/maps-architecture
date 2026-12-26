#!/bin/bash
# one.sh <out prefix> <file with test paths>: one vitest process at one worker, @1000, resumable by its exit-code file
[ -f $1.rc ] && exit 0
cd /home/user/maps-architecture/plat; export PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261226
corepack pnpm exec vitest run --passWithNoTests --maxWorkers=1 --reporter=default --reporter=json --outputFile=$1.json $(cat $2) > $1.log 2>&1
echo $? > $1.rc
