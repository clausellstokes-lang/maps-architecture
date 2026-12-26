D=/home/user/maps-scratch/waves/check-M0-c-04
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
export ROOT=/home/user/maps-architecture/plat
cd /home/user/maps-architecture/plat
mkdir -p $D/c
for i in 0 1 2; do node_modules/.bin/tsx --conditions=plat-source $D/probe/census.mts $D/c/r-$i.jsonl $D/probe/jobs-$i.json > $D/c/r-$i.log 2>&1 & done
wait
touch $D/census.done
