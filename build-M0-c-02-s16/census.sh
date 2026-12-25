#!/usr/bin/env bash
# census.sh <plat dir> <out dir> <processes>: the towns in jobs, ten a process, a record each
export PLAT_D=$1 OUT_D=$2
mkdir -p "$OUT_D"
cd "$PLAT_D" || exit 2
xargs -a /home/user/maps-scratch/waves/build-M0-c-02-s16/jobs -n 6 -P "$3" bash -c 'corepack pnpm exec tsx --conditions=plat-source /home/user/maps-scratch/waves/build-M0-c-02-s16/census.mts "$PLAT_D" "$OUT_D" "$(echo "$*" | tr " " ",")"' x
