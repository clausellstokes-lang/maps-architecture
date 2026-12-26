S=/home/user/maps-scratch/waves/build-M0-c-05-fix-s10
for i in base:close tree:close base:wide tree:wide; do echo $i; done | xargs -P 3 -I{} bash -c 'S='$S'; m=$(echo {} | cut -d: -f1); k=$(echo {} | cut -d: -f2); cd $S/$m/plat/packages/layout; corepack pnpm exec tsx --conditions=plat-source census-s9/hooks.ts 0 15000 $k > $S/hooks-$m-$k.log 2>&1'
touch $S/run2.done
