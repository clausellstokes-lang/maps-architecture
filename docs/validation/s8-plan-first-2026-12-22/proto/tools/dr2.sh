#!/bin/bash
cd /home/user/maps-scratch/ey; export PATH=/opt/node24/bin:$PATH
{ for t in "fusion 24" "fusion 63" "integrated 11" "integrated 110" "fusion 23" "fusion 25" "fusion 83" "fusion 87" "fusion 92" "fusion 118" "integrated 38" "integrated 57"; do echo "$t"; done; for s in 9 10 11 12 13 14; do echo "fusion $s"; echo "integrated $s"; done; } | xargs -P 4 -L1 sh -c 'node gatef.mjs --s8 wavep --run $0 --seed $1 > drift2/$0-$1.txt 2>&1'
for s in $(seq 31 70); do for r in fusion integrated; do echo "$r $s"; done; done | xargs -P 4 -L1 sh -c 'node gatef.mjs --s8 wavep --union --locate --test-size --run $0 --seed $1 > drift2/t-$0-$1.txt 2>&1'; touch drift2/done
