echo $$ > /home/user/maps-scratch/waves/build-M0-c-02-s10/census5b.pid
cd /home/user/maps-architecture/plat
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
xargs -P "$W" -L1 node_modules/.bin/tsx --conditions=plat-source /home/user/maps-scratch/waves/build-M0-c-02-s10/census5.mts /home/user/maps-scratch/waves/build-M0-c-02-s10/c5b < /home/user/maps-scratch/waves/build-M0-c-02-s10/groups5b.txt
echo $? > /home/user/maps-scratch/waves/build-M0-c-02-s10/census5b.rc
