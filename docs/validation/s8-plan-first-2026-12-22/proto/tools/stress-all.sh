#!/bin/bash
cd /home/user/maps-scratch/ey; rm -f st/*; { for s in 2 3; do for f in 0 15 30 45; do echo "faces-$s-$f --what faces --seed $s --from $f --n 15"; done; done
echo "lim-calls-8 --what faces --seed 4 --n 14 --limit 8"; echo "lim-calls-25 --what faces --seed 5 --n 14 --limit 25"; echo "lim-cand-10 --what faces --seed 6 --n 14 --limit 10 --counter cut.candidates"; echo "lim-depth-2 --what faces --seed 7 --n 14 --limit 2 --counter cut.recursionDepth"
for f in 3 6 9 12; do echo "towns-$f --what towns --from $f --n 3"; done; for f in 1 3 5 7; do echo "river-$f --what towns --river --from $f --n 2"; done; } | xargs -P 4 -L1 sh -c 'n=$0; node stress.mjs "$@" > st/$n.txt 2>&1'; touch st/done
