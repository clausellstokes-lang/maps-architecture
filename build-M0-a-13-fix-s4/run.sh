#!/bin/bash
# run.sh <probe> <base|tree|abs plat dir> args… — runs the probe on a copy's sources
L=/home/user/maps-scratch/waves/build-M0-a-13-fix-s4
p=$1; t=$2; shift 2
case $t in base) T=$L/base/plat;; tree) T=/home/user/maps-architecture/plat;; *) T=$t;; esac
cd "$T" || exit 2
exec node --conditions=plat-source --import "$L/base/plat/node_modules/tsx/dist/loader.mjs" "$L/probe/$p.mts" "$T" "$@"
