#!/usr/bin/env bash
# run.sh <plat root> <list file> <out dir> <processes> [extra args]: one record a town, resumable
R=$1; LIST=$(realpath "$2"); mkdir -p "$3"; OUT=$(realpath "$3"); N=$4; X=$5; export R OUT X
one() { f="$OUT/$(echo "$1" | tr -cs 'A-Za-z0-9' '_').json"; [ -s "$f" ] && return 0; cd "$R" || exit 1
  # shellcheck disable=SC2086
  corepack pnpm exec tsx --conditions=plat-source /home/user/maps-scratch/waves/trial-e04s10/probe/s10.mts "$R" $1 $X > "$f.new" 2> "$f.err"; [ -s "$f.new" ] && mv "$f.new" "$f" && [ ! -s "$f.err" ] && rm -f "$f.err"; }
export -f one
xargs -P "$N" -d '\n' -I{} bash -c 'one "{}"' < "$LIST"
