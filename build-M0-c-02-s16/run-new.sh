echo $$ > /home/user/maps-scratch/waves/build-M0-c-02-s16/new.pid
bash /home/user/maps-scratch/waves/build-M0-c-02-s16/census.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/build-M0-c-02-s16/census-new 2 > /home/user/maps-scratch/waves/build-M0-c-02-s16/census-new.log 2>&1
echo $? > /home/user/maps-scratch/waves/build-M0-c-02-s16/census-new.rc
