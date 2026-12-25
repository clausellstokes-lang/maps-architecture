#!/usr/bin/env bash
# census.sh <plat dir> <out dir> <processes> <jobs file>: six towns a process, one record a town (re-entrant)
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
export PLAT_D=$1 OUT_D=$2
mkdir -p "$OUT_D"
cd "$PLAT_D" || exit 2
xargs -a "$4" -n 6 -P "$3" bash -c 'corepack pnpm exec tsx --conditions=plat-source /home/user/maps-scratch/waves/check-M0-c-02/s16/census.mts "$PLAT_D" "$OUT_D" "$(echo "$*" | tr " " ",")"' x
