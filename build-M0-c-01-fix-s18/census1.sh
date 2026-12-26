echo $$ > /home/user/maps-scratch/waves/build-M0-c-01-fix-s18/census1.pid
cd /home/user/maps-architecture/plat
run() { node_modules/.bin/tsx --conditions=plat-source /home/user/maps-scratch/waves/build-M0-c-01-fix-s18/probe/census.mts $1/$2-$3.jsonl /home/user/maps-scratch/waves/build-M0-c-01-fix-s18/probe/big-$3.json > $1/$2-$3.log 2>&1; }
mkdir -p /home/user/maps-scratch/waves/build-M0-c-01-fix-s18/b0 /home/user/maps-scratch/waves/build-M0-c-01-fix-s18/b1
export ROOT=/home/user/maps-architecture/plat
for i in 0 1 2; do run /home/user/maps-scratch/waves/build-M0-c-01-fix-s18/b1 new $i & done
wait
touch /home/user/maps-scratch/waves/build-M0-c-01-fix-s18/census1.done
