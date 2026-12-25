export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-01
cd $D/m4 && node_modules/.bin/tsx --conditions=plat-source $D/probe/town-base.mts $D/m4 $D/s95-base S5 relief60 95 > $D/s95-base.log 2>&1; echo $? > $D/s95-base.rc
touch $D/s95.done
