#!/bin/bash
# bgv.sh <mirror> <out dir> <name> <workers> <vitest args…>: one vitest run in <mirror>/plat; log, JSON report, exit code and done-file in <out dir>
S=/home/user/maps-scratch/waves/check-M0-c-02/s18
m=$1; o=$2; n=$3; w=$4; shift 4
mkdir -p "$S/$o"
cd "$S/$m/plat" || exit 2
corepack pnpm exec vitest run --maxWorkers="$w" --reporter=default --reporter=json --outputFile="$S/$o/$n.json" "$@" > "$S/$o/$n.log" 2>&1
echo $? > "$S/$o/$n.rc"
touch "$S/$o/$n.done"
