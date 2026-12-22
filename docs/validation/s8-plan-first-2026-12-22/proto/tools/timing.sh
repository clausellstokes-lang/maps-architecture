#!/bin/bash
# timing.sh <list file> <outdir>: one process at a time; the one-minute load before each run
cd /home/user/maps-scratch/ey; export PATH=/opt/node24/bin:$PATH; mkdir -p $2
while IFS='|' read -r name args; do for r in 1 2 3; do for t in "f3 fusion 3" "i4 integrated 4"; do set -- $t "$1" "$2"; l=$(cut -d' ' -f1 /proc/loadavg); node run.mjs $args --run $2 --seed $3 --out /dev/null > $5/$name-$1-$r.txt 2>&1 < /dev/null; echo "LOAD $l" >> $5/$name-$1-$r.txt; set -- "$4" "$5"; done; done; done < $1
touch $2/done
