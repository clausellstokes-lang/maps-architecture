echo $$ > /home/user/maps-scratch/waves/build-M0-c-02-s10/census.pid
cd /home/user/maps-architecture/plat
export NUDGE=1
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
xargs -P "$W" -L1 node_modules/.bin/tsx --conditions=plat-source /home/user/maps-scratch/waves/build-M0-c-02-s10/census.mts /home/user/maps-scratch/waves/build-M0-c-02-s10/census < /home/user/maps-scratch/waves/build-M0-c-02-s10/groups.txt
echo $? > /home/user/maps-scratch/waves/build-M0-c-02-s10/census.rc
touch /home/user/maps-scratch/waves/build-M0-c-02-s10/census.done
