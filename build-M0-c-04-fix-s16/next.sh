D=/home/user/maps-scratch/waves/build-M0-c-04-fix-s16
until [ -e $D/t1.done ]; do sleep 5; done
bash $D/run.sh t7 $D/snap1 census6.mts j7
bash $D/run.sh b7 $D/base census6.mts j7
