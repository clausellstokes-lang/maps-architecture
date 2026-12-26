#!/usr/bin/env bash
echo $$ > /home/user/maps-scratch/waves/build-e04s9/census.pid
S=/home/user/maps-scratch/waves/build-e04s9; mkdir -p $S/census; export S
one() { f="$S/census/$(echo "$1" | tr -cs 'A-Za-z0-9' '_').json"; [ -s "$f" ] && return 0; cd $S/w/plat || exit 1
  corepack pnpm exec tsx --conditions=plat-source $S/probe/s9.mts $S/w/plat $1 v=0,A,B,F,D,ABFD > "$f.new" 2> "$f.err"; [ -s "$f.new" ] && mv "$f.new" "$f"; }
export -f one
xargs -P "${1:-2}" -d '\n' -I{} bash -c 'one "{}"' < /home/user/maps-scratch/waves/build-e04s9/towns.txt
touch $S/census.done
