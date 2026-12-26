export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s15
cd /home/user/maps-architecture/plat
corepack pnpm exec tsx --conditions=plat-source $D/x3/ref.mts /home/user/maps-architecture/plat $D/x3/tree.json > $D/x3/tree.log 2>&1; echo $? > $D/x3/tree.rc
touch $D/x3/done
