D=/home/user/maps-scratch/waves/build-M0-c-01-s11; cd $D/snap1
node_modules/.bin/tsx --conditions=plat-source $D/probe/h5.mts $D/snap1 river 1 260 > $D/hw-river.txt 2>&1
node_modules/.bin/tsx --conditions=plat-source $D/probe/h5.mts $D/snap1 r900 121 500 > $D/hw-r900.txt 2>&1
touch $D/hw.done
