#!/usr/bin/env bash
# count.sh: S1 to S4 of the 1 280 towns on the tree, then on the base, resumable (one file a town)
W=/home/user/maps-scratch/waves/build-M0-c-03-s8
echo $$ > $W/count.pid
L=r3000t:1-100,smallriver:1-300,rivert:1-100,river:1-100,flat:1-100,ep20:1-300,r60:1-60,r60c:1-60,r3000:1-100,r60t:1-60
for side in tree base; do for i in 0 1; do bash $W/run.sh $side count.mts $W/n-$side $L $i/2 >> $W/n-$side.$i.log 2>&1 & done; wait; echo done > $W/n-$side.done; done
touch $W/count.done
