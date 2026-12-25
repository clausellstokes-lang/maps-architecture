#!/bin/bash
# one.sh "<kind> <seed> <size> <river> <answer>": one record, skipped where it stands
read k s z r a <<< "$1"; D=/home/user/maps-scratch/waves/b03-s11-work/census; n=$k-$s-$z-$r-$a
[ -s $D/$n.json ] && exit 0
cd /home/user/maps-scratch/waves/b03-s11-work/plat && PLAT_ROOT=/home/user/maps-scratch/waves/b03-s11-work/plat node --max-old-space-size=4000 --conditions=plat-source --import tsx ../probe/census.mts $k $s $z $r $a $D/$n.tmp > $D/$n.log 2>&1 && mv $D/$n.tmp $D/$n.json; echo "$n $?" >> $D/rc.txt
