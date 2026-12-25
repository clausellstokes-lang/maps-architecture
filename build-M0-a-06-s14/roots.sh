W=/home/user/maps-scratch/waves/build-M0-a-06-s14
for k in ct cb; do for r in spike integrated; do [ -f $W/roots/$k-$r.rc ] || { $W/r.sh $W/$k/plat $W/probe/roots.mts $r > $W/roots/$k-$r.txt 2>&1; echo $? > $W/roots/$k-$r.rc; }; done; done; touch $W/roots/done
