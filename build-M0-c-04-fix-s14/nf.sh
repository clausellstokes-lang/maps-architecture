cd /home/user/maps-architecture
T=packages/layout/test/growth
F=""; for f in boundary growth guards held-coarse held-unit held later-bank later-course later-gates later-roads later-towns proof q173 resettle second-try site span spawn stage1 ways; do F="$F $T/s5ab/$f.test.ts"; done
bash tools/session/near.sh /home/user/maps-scratch/waves/build-M0-c-04-fix-s14/tree/plat /home/user/maps-scratch/waves/build-M0-c-04-fix-s14/nears5ab 3 $F $T/s5cd/capacity.test.ts $T/s5cd/reach.test.ts $T/s5cd/rim.test.ts > /home/user/maps-scratch/waves/build-M0-c-04-fix-s14/nf.out 2>&1
touch /home/user/maps-scratch/waves/build-M0-c-04-fix-s14/nf.done
