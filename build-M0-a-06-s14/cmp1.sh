W=/home/user/maps-scratch/waves/build-M0-a-06-s14; T=/home/user/maps-architecture/plat
run(){ $W/p.sh $1 $3 > $W/out/$2.$(echo $3|tr ' ' '_').txt 2>&1; }
export -f run; export W T
for x in "isl2.mts 1200" "isl3.mts 1200" "multi.mts 150" "gen.mts 300"; do run $T tree "$x" & run $W/proto/plat proto "$x" & run $W/base/plat base "$x" & wait; done; touch $W/out/cmp1.done
