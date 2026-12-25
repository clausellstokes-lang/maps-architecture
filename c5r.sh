D=/home/user/maps-scratch/waves/build-M0-c-01-s11; P=$D/snap3; O=$D/census-5; export P O D; cd $P
xargs -P 2 -I{} bash -c 'set -- {}; node_modules/.bin/tsx --conditions=plat-source $D/probe/town2.mts $P $O "$@" >> $O/err2.log 2>&1' < $D/jobs5r; touch $O/done2
