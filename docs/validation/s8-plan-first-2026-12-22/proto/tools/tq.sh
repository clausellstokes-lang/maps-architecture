#!/bin/bash
cd /home/user/maps-scratch/ey; export PATH=/opt/node24/bin:$PATH
for r in 1 2 3 4 5; do for t in "f3 fusion 3" "i4 integrated 4"; do read -r k run seed <<< "$t"
 o="now path"; [ $((r%2)) = 0 ] && o="path now"
 for n in $o; do a=""; [ $n = path ] && a="--steady path"; l=$(cut -d' ' -f1 /proc/loadavg); node runq.mjs --s8 wavexp --load --one --guard $a --run $run --seed $seed --out /dev/null > tmq/$n-$k-$r.txt 2>&1 < /dev/null; echo "LOAD $l" >> tmq/$n-$k-$r.txt; done; done; done; touch tmq/done
