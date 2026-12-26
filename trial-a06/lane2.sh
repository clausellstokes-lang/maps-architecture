#!/bin/bash
# lane2.sh: once the towns are done, the same jobs from the end of the list
while [ "$(ls /home/user/maps-scratch/waves/trial-a06/towns/final/*.rc | wc -l)" -lt 8 ]; do sleep 5; done
O=/home/user/maps-scratch/waves/trial-a06/last; cd /home/user/maps-scratch/trial-wt/plat
for n in mid-tree rest-tree-all rest-tree-many rest-tree-one str-tree-1 net-base-4; do
  [ -f $O/$n.rc ] || [ -f $O/$n.json -a $n != str-tree-1 ] && continue
  a=$(grep "^$n " $O/jobs | cut -d' ' -f2-); timeout 1500 corepack pnpm exec tsx --conditions=plat-source $a > $O/$n.json 2>&1; echo $? > $O/$n.rc
done
