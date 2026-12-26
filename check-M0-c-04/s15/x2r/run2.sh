export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s15
cd /home/user/maps-architecture/plat
corepack pnpm exec tsx --conditions=plat-source $D/x2r/reach.mts /home/user/maps-architecture/plat flat 21 $D/x2r/flat21b.json > $D/x2r/flat21b.log 2>&1; echo $? > $D/x2r/flat21b.rc
touch $D/x2r/done2
