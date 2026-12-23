#!/bin/bash
cd /home/user/maps-scratch/ey; export PATH=/opt/node24/bin:$PATH
for v in "path 0" "path 1" "path 2" "count 0" "count 1" "count 2"; do set -- $v; for f in $(seq 1 10 111); do for r in fusion integrated; do echo "$1-$2-$r-$f --city --four --modes wavep --steady $1 --salt $2 --run $r --from $f --n 10"; done; done; done | xargs -P 4 -L1 sh -c 'n=$0; node details.mjs "$@" > salt/$n.txt 2>&1'; touch salt/done
