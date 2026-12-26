export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-e-04/s8
cd /home/user/maps-architecture/plat
[ -f $D/ab-tree.rc ] || { corepack pnpm exec tsx --conditions=plat-source $D/probe/ab.mts /home/user/maps-architecture/plat > $D/ab-tree.txt 2> $D/ab-tree.err; echo $? > $D/ab-tree.rc; }
cd $D/base
[ -f $D/ab-base.rc ] || { corepack pnpm exec tsx --conditions=plat-source $D/probe/ab.mts $D/base > $D/ab-base.txt 2> $D/ab-base.err; echo $? > $D/ab-base.rc; }
touch $D/ab.done
