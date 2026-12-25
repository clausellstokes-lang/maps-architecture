#!/bin/bash
# one.sh "<kind> <seed> <size> <river> <answer>": one record, skipped where it stands
read k s z r a <<< "$1"; E=/home/user/maps-scratch/waves/b03-s11-work/census-final; n=$k-$s-$z-$r-$a
[ -s $E/$n.json ] && exit 0
cd /home/user/maps-scratch/waves/b03-s11-work/plat && PLAT_ROOT=/home/user/maps-scratch/waves/b03-s11-work/plat node --max-old-space-size=4000 --conditions=plat-source --import tsx ../probe/census.mts $k $s $z $r $a $E/$n.tmp > $E/$n.log 2>&1 && mv $E/$n.tmp $E/$n.json; echo "$n $?" >> $E/rc.txt
