#!/usr/bin/env bash
# census-run.sh <plat dir> <list file> <out dir> <processes>: one record and one exit code a derivation; a second call does what is missing.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
PLAT=$1; LIST=$2; OUT=$3; N=$4; mkdir -p "$OUT"
export PLAT OUT
one() {
  local name=$1 seed=$2 upto=$3; local f="$OUT/${name/:/-}_${seed}_${upto}"
  [ -f "$f.rc" ] && return 0
  cd "$PLAT" || return 2
  timeout 1500 corepack pnpm exec tsx --conditions=plat-source /home/user/maps-scratch/waves/check-M0-c-04/s15/census.mts "$PLAT" "$name" "$seed" "$upto" "$f.json" > "$f.log" 2>&1
  echo $? > "$f.rc"
}
export -f one
xargs -P "$N" -L 1 bash -c 'one "$0" "$1" "$2"' < "$LIST"
