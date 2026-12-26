#!/usr/bin/env bash
# run.sh <plat root> <list file> <out dir> <processes>: one record a town, resumable (a finished record is never run again)
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
R=$1; LIST=$2; mkdir -p "$3"; OUT=$3; N=$4; export R OUT
one() { f="$OUT/$(echo "$1" | tr -cs 'A-Za-z0-9' '_').json"; [ -s "$f" ] && return 0; cd "$R" || exit 1
  # shellcheck disable=SC2086
  t="$f.new.$$"; corepack pnpm exec tsx --conditions=plat-source /home/user/maps-scratch/waves/check-M0-e-04/s8/probe/cen3.mts "$R" $1 > "$t" 2> "$f.err.$$"; if [ -s "$t" ] && [ ! -s "$f" ]; then cp "$t" "$f"; fi; }
export -f one
xargs -P "$N" -d '\n' -I{} bash -c 'one "{}"' < "$LIST"
