#!/bin/bash
# cmpall.sh <mode> <prefix> : the six towns in parallel, compared with the exact-kerb oracle
cd /home/user/maps-scratch/ey; M=$1; P=$2; export PATH=/root/.local/bin:/opt/node24/bin:$PATH
Z="--test-size --frame-ha 900 --walled-ha 30"
printf '%s\n' "integrated 4 c" "fusion 3 c" "fusion 1 t $Z" "integrated 1 t $Z" "fusion 2 t $Z" "integrated 2 t $Z" | M=$M P=$P xargs -P 4 -L1 sh -c 'r=$0; s=$1; z=$2; shift 2; node run.mjs --s8 $M --run $r --seed $s "$@" --out or/$P-$r-$s-$z.json > or/$P-$r-$s-$z.log 2>&1'
for x in fusion-1-t integrated-1-t fusion-2-t integrated-2-t fusion-3-c integrated-4-c; do echo "== $x"; head -1 or/$P-$x.log | cut -c1-420; node cmp.mjs or/$P-$x.json or/x-$x.json | tr -d '\n' | sed 's/  */ /g; s/stats.*lanes/lanes/'; echo; done
