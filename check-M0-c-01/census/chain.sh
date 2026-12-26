echo $$ > /home/user/maps-scratch/waves/check-M0-c-01/census/chain.pid
C=/home/user/maps-scratch/waves/check-M0-c-01/census
cd /home/user/maps-architecture/plat
( ROOT=/home/user/maps-scratch/waves/check-M0-c-01/m3 node_modules/.bin/tsx --conditions=plat-source /home/user/maps-scratch/waves/check-M0-c-01/probe/census.mts /home/user/maps-scratch/waves/check-M0-c-01/census/p1-inland.jsonl /home/user/maps-scratch/waves/check-M0-c-01/probe/p1.json > /home/user/maps-scratch/waves/check-M0-c-01/census/p1-inland.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-01/census/p1-inland.rc ) &
node_modules/.bin/tsx --conditions=plat-source /home/user/maps-scratch/waves/check-M0-c-01/probe/census.mts /home/user/maps-scratch/waves/check-M0-c-01/census/own40.jsonl /home/user/maps-scratch/waves/check-M0-c-01/probe/own40.json > /home/user/maps-scratch/waves/check-M0-c-01/census/own40.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-01/census/own40.rc
node_modules/.bin/tsx --conditions=plat-source /home/user/maps-scratch/waves/check-M0-c-01/probe/census.mts /home/user/maps-scratch/waves/check-M0-c-01/census/third.jsonl /home/user/maps-scratch/waves/build-M0-c-01-fix-s18/probe/big-0.json > /home/user/maps-scratch/waves/check-M0-c-01/census/third.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-01/census/third.rc
wait
touch /home/user/maps-scratch/waves/check-M0-c-01/census/chain.done
