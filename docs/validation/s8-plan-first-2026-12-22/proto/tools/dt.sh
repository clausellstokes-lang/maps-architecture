#!/bin/bash
cd /home/user/maps-scratch/ey; export PATH=/opt/node24/bin:$PATH
for f in 1 6 11 16 21 26 31 36 41 46 51 56; do for r in fusion integrated; do echo "$r-$f --modes base,plan2xp,wavep --run $r --from $f --n 5 --four"; done; done | xargs -P 3 -L1 sh -c 'n=$0; node detail.mjs "$@" > dt/$n.txt 2>&1'; touch dt/done
