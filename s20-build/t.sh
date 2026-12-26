#!/usr/bin/env bash
# t.sh <log name> <vitest args...>
N=$1; shift; D=/home/user/maps-scratch/waves/s20-build/t; mkdir -p $D
cd /home/user/maps-architecture/plat && corepack pnpm exec vitest run --maxWorkers=1 "$@" > $D/$N.log 2>&1; echo $? > $D/$N.rc
