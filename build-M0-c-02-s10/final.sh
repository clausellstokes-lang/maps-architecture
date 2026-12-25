echo $$ > /home/user/maps-scratch/waves/build-M0-c-02-s10/final.pid
cd /home/user/maps-architecture/plat

W=2
xargs -P "$W" -L1 node_modules/.bin/tsx --conditions=plat-source /home/user/maps-scratch/waves/build-M0-c-02-s10/census.mts /home/user/maps-scratch/waves/build-M0-c-02-s10/final < /home/user/maps-scratch/waves/build-M0-c-02-s10/groups.txt
echo $? > /home/user/maps-scratch/waves/build-M0-c-02-s10/final.rc
touch /home/user/maps-scratch/waves/build-M0-c-02-s10/final.done
