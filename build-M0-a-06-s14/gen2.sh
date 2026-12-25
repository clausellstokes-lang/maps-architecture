W=/home/user/maps-scratch/waves/build-M0-a-06-s14; T=/home/user/maps-architecture/plat
( $W/p.sh $T gen.mts 1500 20000 > $W/out/gen2a.txt 2>&1; echo $? > $W/out/gen2a.rc ) &
( WR=1 $W/p.sh $T gen.mts 1500 30000 > $W/out/gen2b.txt 2>&1; echo $? > $W/out/gen2b.rc ) &
( $W/p.sh $T corr.mts 120 > $W/out/corr.txt 2>&1; echo $? > $W/out/corr.rc ) &
wait
