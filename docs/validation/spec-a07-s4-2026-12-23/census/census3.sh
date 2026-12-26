#!/bin/bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/wt-a07s4/plat
L=$PWD/$(ls -d node_modules/.pnpm/tsx@*/node_modules/tsx/dist/loader.mjs | head -1)
W=/home/user/maps-scratch/a07s4/work
while pgrep -f work/census2.sh > /dev/null; do sleep 5; done
for seed in 1 2 3 4 5 6 7 8 9 10 11 12; do for river in 0 1; do for kind in integrated fusion; do
  [ -f $W/stop3 ] && exit 0
  tag=$kind-$seed-$river
  [ -f $W/census-$tag.exit ] && continue
  flock $W/lock nice -n 5 timeout 590 node --conditions=plat-source --import "$L" zz-a07s4-census.mts $kind $seed $river $W/census.jsonl > $W/census-$tag.log 2>&1
  echo $? > $W/census-$tag.exit
done; done; done
