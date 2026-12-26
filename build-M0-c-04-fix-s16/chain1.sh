echo $$ > /home/user/maps-scratch/waves/build-M0-c-04-fix-s16/chain1.pid
D=/home/user/maps-scratch/waves/build-M0-c-04-fix-s16
bash $D/run.sh t5 $D/snap3 census6.mts j6
bash $D/run.sh t7 $D/snap3 census6.mts j7
bash $D/run.sh b7 $D/base census6.mts j7
bash $D/run.sh b6 $D/base census6.mts j6
