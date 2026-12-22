#!/bin/bash
# final.sh : today's code and the prototype in turn, one process at a time, three rounds; the one-minute load before each run
cd /home/user/maps-scratch/ey; export PATH=/opt/node24/bin:$PATH; mkdir -p tm/f; sleep 90
for r in 1 2 3; do while IFS='|' read -r name args; do for t in "f3 fusion 3" "i4 integrated 4"; do read -r k run seed <<< "$t"; l=$(cut -d' ' -f1 /proc/loadavg); node runf.mjs $args --run $run --seed $seed --out /dev/null > tm/f/$name-$k-$r.txt 2>&1 < /dev/null; echo "LOAD $l" >> tm/f/$name-$k-$r.txt; done; done < Lf; done; touch tm/f/done
