S=/home/user/maps-scratch/waves/M0-c-03-s6
for x in base tree; do echo "== $x $1"; cp $S/probe2.mts $S/dbg-$x/plat/packages/layout/test/backbone/zz-probe2.mts; cd $S/dbg-$x/plat; L=$(ls -d $PWD/node_modules/.pnpm/tsx@*/node_modules/tsx/dist/loader.mjs|head -1); node --conditions=plat-source --import $L packages/layout/test/backbone/zz-probe2.mts $1 $(($1+1)) /dev/stdout show | cut -c1-1000; done
