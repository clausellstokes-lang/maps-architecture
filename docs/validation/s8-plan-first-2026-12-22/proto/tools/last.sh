#!/bin/bash
# the last broad check on the final code: 40 fresh small towns (seeds 71-90), 12 fresh CITY towns, faces, rivers
cd /home/user/maps-scratch/ey; export PATH=/opt/node24/bin:$PATH; mkdir -p lastc
{ for s in $(seq 71 90); do for r in fusion integrated; do echo "G t-$r-$s --test-size --run $r --seed $s"; done; done; for s in 43 44 45 46 47 48; do for r in fusion integrated; do echo "G c-$r-$s --run $r --seed $s"; done; done
for f in 0 30 60; do echo "S faces-$f --what faces --seed 26 --from $f --n 30"; done; echo "S river --what towns --river --from 41 --n 5"; } | xargs -P 4 -L1 sh -c 'k=$0; n=$1; shift; if [ $k = G ]; then node gateh.mjs --s8 wavep "$@" > lastc/$n.txt 2>&1; else node stress.mjs "$@" > lastc/$n.txt 2>&1; fi'; touch lastc/done
