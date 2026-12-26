echo $$ > /home/user/maps-scratch/waves/build-M0-c-01-fix-s18/census2.pid
cd /home/user/maps-architecture/plat
export ROOT=/home/user/maps-architecture/plat
for i in 0 1 2; do node_modules/.bin/tsx --conditions=plat-source /home/user/maps-scratch/waves/build-M0-c-01-fix-s18/probe/census.mts /home/user/maps-scratch/waves/build-M0-c-01-fix-s18/b2/new-$i.jsonl /home/user/maps-scratch/waves/build-M0-c-01-fix-s18/probe/bounded-$i.json > /home/user/maps-scratch/waves/build-M0-c-01-fix-s18/b2/new-$i.log 2>&1 & done
wait
touch /home/user/maps-scratch/waves/build-M0-c-01-fix-s18/census2.done
