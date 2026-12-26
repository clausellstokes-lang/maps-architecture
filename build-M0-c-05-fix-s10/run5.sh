S=/home/user/maps-scratch/waves/build-M0-c-05-fix-s10
(for i in fin:tight2:20000 fin:tight2:50000 fin:close:0; do echo H $i; done; sed 's/^/T /' $S/towns) | xargs -P 3 -I{} bash -c 'S='$S'; set -- {}; if [ $1 = H ]; then IFS=: read m k f <<< $2; cd $S/$m/plat/packages/layout; corepack pnpm exec tsx --conditions=plat-source census-s9/hooks2.ts $f 30000 $k > $S/hooks5-$m-$k-$f.log 2>&1; else shift; bash $S/one.sh town "$@"; fi'
touch $S/run5.done
