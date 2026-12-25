S=/home/user/maps-scratch/waves/M0-c-03-s6
for x in base tree; do cd $S/$x/plat; L=$(ls -d $PWD/node_modules/.pnpm/tsx@*/node_modules/tsx/dist/loader.mjs|head -1); node --conditions=plat-source --import $L packages/layout/test/backbone/zz-probe.mts 0 4000 $S/p-$x.jsonl; done
touch $S/probe.done
