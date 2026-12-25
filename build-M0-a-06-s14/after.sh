W=/home/user/maps-scratch/waves/build-M0-a-06-s14
until [ -e $W/mut/done ]; do sleep 5; done
$W/r.sh /home/user/maps-architecture/plat $W/probe/census.mts > $W/census/tree.txt 2>&1
for r in spike integrated; do $W/r.sh $W/ct/plat $W/probe/roots.mts $r > $W/roots/ct-$r.txt 2>&1; done; touch $W/after.done
