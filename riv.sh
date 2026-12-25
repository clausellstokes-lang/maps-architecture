D=/home/user/maps-scratch/waves/build-M0-c-01-s9
run() { P=$1; O=$2; F=$3; cd $P; node_modules/.bin/tsx --conditions=plat-source $D/probe/town2.mts $P $O S3 $F $(seq $4 $5) >> $O.err 2>&1; }
for F in rivert relief60t; do run $D/snap1/plat $D/s3-after $F 1 300 & run $D/base/plat $D/s3-before $F 1 300 & wait; done
touch $D/riv.done
