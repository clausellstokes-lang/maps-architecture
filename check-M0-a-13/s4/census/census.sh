#!/bin/bash
# check/M0-a-13-close-s4: B-FUZZ's 10^4 cases per seed, the tree's warp.ts against the base's, case by case (MIRROR only).
D=/home/user/maps-scratch/waves/check-M0-a-13/s4
M=$D/mirror/plat
F=$M/packages/kernel/src/warp/warp.ts
cp "$F" $D/census/warp.tree.ts
cd "$M" || exit 1
for variant in tree base; do
  if [ $variant = base ]; then cp $D/base/plat__packages__kernel__src__warp__warp.ts "$F"; else cp $D/census/warp.tree.ts "$F"; fi
  for seed in 1 2 20261110 77001; do
    [ -e $D/census/$variant-$seed.rc ] && continue
    CENSUS_OUT=$D/census/$variant-$seed.json PLAT_FUZZ_SEED=$seed env -u PLAT_FUZZ_RUNS corepack pnpm exec vitest run --maxWorkers=1 -t 'cases: every committed' packages/kernel/test/warp/zz-census.test.ts > $D/census/$variant-$seed.log 2>&1; echo $? > $D/census/$variant-$seed.rc
  done
done
cp $D/census/warp.tree.ts "$F"
cmp "$F" /home/user/maps-architecture/plat/packages/kernel/src/warp/warp.ts && echo restored > $D/census/restored.txt
touch $D/census/census.done
