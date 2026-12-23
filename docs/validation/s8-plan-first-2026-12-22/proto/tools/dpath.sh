#!/bin/bash
cd /home/user/maps-scratch/ey; export PATH=/opt/node24/bin:$PATH
for f in $(seq 1 5 116); do for r in fusion integrated; do echo "$r-$f --city --areas --modes wavep --steady path --run $r --from $f --n 5"; done; done | xargs -P 4 -L1 sh -c 'n=$0; node detailp.mjs "$@" > dpath/$n.txt 2>&1'; touch dpath/done
