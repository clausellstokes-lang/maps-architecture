D=/home/user/maps-scratch/waves/build-M0-c-01-s11; O=$D/inv-$2; mkdir -p $O; cd $1
cat > $O/jobs <<'J'
flat 1 20
river 1 10
river 11 20
relief60 1 6
relief3000 1 3
relief3000 4 6
hill200 1 8
hill400 1 3
relief60t 1 20
rivert 1 20
flat240 1 20
smallriver 1 60
J
export D O; xargs -P 3 -I{} bash -c 'set -- {}; node_modules/.bin/tsx --conditions=plat-source $D/probe/inv.mts $PWD $1 $2 $3 > $O/$1-$2.txt 2>&1' < $O/jobs; touch $O/done
