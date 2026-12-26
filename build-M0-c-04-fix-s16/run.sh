# run.sh <side dir> <ROOT> <script> <jobs prefix>: three processes
D=/home/user/maps-scratch/waves/build-M0-c-04-fix-s16
mkdir -p $D/$1; cd /home/user/maps-architecture/plat; export ROOT=$2; rm -f $D/$1.done
for i in 0 1 2; do node_modules/.bin/tsx --conditions=plat-source $D/probe/$3 $D/$1/r-$i.jsonl $D/probe/$4-$i.json > $D/$1/r-$i.log 2>&1 & done
wait; touch $D/$1.done
