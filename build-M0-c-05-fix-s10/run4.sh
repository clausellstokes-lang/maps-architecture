S=/home/user/maps-scratch/waves/build-M0-c-05-fix-s10
for i in tree:tight2:20000 r52:tight2:20000 base:tight2:20000 tree:tight2:50000 r52:tight2:50000 base:tight2:50000; do echo $i; done | xargs -P 3 -I{} bash -c 'S='$S'; IFS=: read m k f <<< {}; cd $S/$m/plat/packages/layout; corepack pnpm exec tsx --conditions=plat-source census-s9/hooks2.ts $f 30000 $k > $S/hooks4-$m-$k-$f.log 2>&1'
touch $S/run4.done
