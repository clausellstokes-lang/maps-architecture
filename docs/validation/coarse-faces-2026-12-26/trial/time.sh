#!/usr/bin/env bash
# time.sh <rounds> <town...>: S5 alone on the base tree and on the prototype's, in turn, each its own process; prints wall and CPU ms of S5 (time.ts)
T=/home/user/maps-scratch/waves/trial-s12; N=$1; shift
for ((r=0;r<N;r+=1)); do for t in "$@"; do for w in base fin; do cd /home/user/maps-scratch/s12-$w/plat; echo "$w $(cat /proc/loadavg | cut -d' ' -f1) $(corepack pnpm exec tsx --conditions=plat-source packages/layout/census-s12/time.ts $t)"; done; done; done
