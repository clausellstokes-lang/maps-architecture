#!/usr/bin/env bash
# census.sh <processes>: one record a town, resumable; the empty switch is the tree's own grow.ts, Y LINE 1 alone, Z neither
echo $$ > /home/user/maps-scratch/waves/build-e04s10/census.pid
S=/home/user/maps-scratch/waves/build-e04s10; mkdir -p $S/census; export S
one() { f="$S/census/$(echo "$1" | tr -cs 'A-Za-z0-9' '_').json"; [ -s "$f" ] && return 0; cd $S/cplat/plat || exit 1
  corepack pnpm exec tsx --conditions=plat-source $S/probe/s10.mts $S/cplat/plat $1 v=Z,Y,0,0 > "$f.new" 2> "$f.err"; [ -s "$f.new" ] && mv "$f.new" "$f"; }
export -f one
xargs -P "${1:-2}" -d '\n' -I{} bash -c 'one "{}"' < $S/towns.txt
touch $S/census.done
