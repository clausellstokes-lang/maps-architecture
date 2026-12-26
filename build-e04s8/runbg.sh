#!/usr/bin/env bash
# runbg.sh <name> <workers> <vitest args...>: in the tree, log + rc
N=$1; W=$2; shift 2; D=/home/user/maps-scratch/waves/build-e04s8
cd /home/user/maps-architecture/plat && corepack pnpm exec vitest run --maxWorkers=$W "$@" > $D/$N.log 2>&1; echo $? > $D/$N.rc
