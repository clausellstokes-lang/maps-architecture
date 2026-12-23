#!/bin/bash
cd /home/user/maps-scratch/ey; export PATH=/opt/node24/bin:$PATH; cp stress.mjs stressb.mjs
{ for s in 13 21 22 23 24 25; do for f in 0 15 30 45 60 75; do echo "faces-$s-$f --what faces --seed $s --from $f --n 15"; done; done
for f in 1 6 11 16 21 26 31 36; do echo "river-$f --what towns --river --from $f --n 5"; done; for f in 21 26 31 36 41 46; do echo "towns-$f --what towns --from $f --n 5"; done
for c in cut.kernelCalls cut.candidates; do for l in 6 12 24; do echo "lim-$c-$l --what faces --seed 3$l --n 12 --limit $l --counter $c"; done; done; for l in 2 3 4; do echo "lim-depth-$l --what faces --seed 4$l --n 12 --limit $l --counter cut.recursionDepth"; done; } | xargs -P 4 -L1 sh -c 'n=$0; node stressb.mjs "$@" > big/$n.txt 2>&1'; touch big/done
