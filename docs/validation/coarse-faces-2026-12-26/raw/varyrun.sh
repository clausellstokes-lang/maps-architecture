#!/usr/bin/env bash
export S12='{}' VARS="$(cat /home/user/maps-scratch/waves/trial-s12/vars.json)"; T=/home/user/maps-scratch/waves/trial-s12; cd /home/user/maps-scratch/s12-wt/plat
for i in 0 27 54 81 108; do timeout 1200 corepack pnpm exec tsx --conditions=plat-source packages/layout/census-s12/vary.ts $T/$1 $T/coarse.txt $i $((i+27)) > $T/logs/$1-$i.log 2>&1; echo "part $i exit $?" >> $T/logs/$1-exits.txt; done
