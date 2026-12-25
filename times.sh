D=/home/user/maps-scratch/waves/build-M0-c-01-s15
cd $D/base; node_modules/.bin/tsx --conditions=plat-source $D/times.mts $D/base 1 2 3 > $D/times-base.jsonl 2>&1
cd $D/snap1; node_modules/.bin/tsx --conditions=plat-source $D/times.mts $D/snap1 1 2 3 > $D/times-tree.jsonl 2>&1
touch $D/times.done
