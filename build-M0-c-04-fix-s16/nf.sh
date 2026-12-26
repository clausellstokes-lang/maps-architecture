echo $$ > /home/user/maps-scratch/waves/build-M0-c-04-fix-s16/nf.pid
D=/home/user/maps-scratch/waves/build-M0-c-04-fix-s16; T=packages/layout/test
cd /home/user/maps-architecture
F=""; for f in boundary foot growth guards held-coarse held-unit held later-bank later-course later-gates later-roads later-towns proof q173 resettle second-try shared-line shared-towns site span spawn stage1 ways; do F="$F $T/growth/s5ab/$f.test.ts"; done
bash tools/session/near.sh $D/snap6/plat $D/near 2 $F $T/enceinte/joined.test.ts $T/enceinte/trace.test.ts $T/enceinte/laid.test.ts $T/growth/s5cd/capacity.test.ts $T/growth/s5cd/reach.test.ts $T/growth/s5cd/rim.test.ts > $D/near.out 2>&1; echo $? > $D/near.rc
touch $D/near.done
