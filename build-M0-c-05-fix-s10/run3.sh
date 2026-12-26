S=/home/user/maps-scratch/waves/build-M0-c-05-fix-s10
for i in tree:close r52:close base:tight tree:tight r52:tight; do echo $i; done | xargs -P 3 -I{} bash -c 'S='$S'; m=$(echo {} | cut -d: -f1); k=$(echo {} | cut -d: -f2); cd $S/$m/plat/packages/layout; corepack pnpm exec tsx --conditions=plat-source census-s9/hooks2.ts 0 20000 $k > $S/hooks2-$m-$k.log 2>&1'
touch $S/run3.done
