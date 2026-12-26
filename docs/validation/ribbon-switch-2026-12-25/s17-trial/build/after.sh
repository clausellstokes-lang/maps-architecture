#!/bin/bash
# After the landing: scan tests at 1000, NEAR s5ab at full strength, the 168 towns, on the mirror j-wt that holds the landed layout package.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
O=/home/user/maps-scratch/waves/s17-after; M=/home/user/maps-scratch/j-wt; R=/home/user/maps-architecture; mkdir -p $O
if [ ! -f $O/synced ]; then
  python3 -c "import shutil; s='/home/user/maps-architecture/plat/packages/layout/'; m='/home/user/maps-scratch/j-wt/plat/packages/layout/'; [(shutil.rmtree(m+d), shutil.copytree(s+d, m+d)) for d in ('src','test')]" && (cd $M/plat && corepack pnpm build) > $O/build.log 2>&1 || exit 1
  sha256sum $M/plat/packages/layout/src/growth/mainRoads.ts > $O/synced
fi
cd $M/plat
[ -f $O/scan1000.rc ] || { PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=2 packages/layout/test/growth/s5cd/locator.test.ts packages/layout/test/growth/s5ab/guards.test.ts > $O/scan1000.log 2>&1; echo $? > $O/scan1000.rc; }
[ -f $O/near.rc ] || { bash $R/tools/session/near.sh $M/plat $O/near 2 packages/layout/test/growth/s5ab > $O/near.log 2>&1; echo $? > $O/near.rc; }
mapfile -t T < /home/user/maps-scratch/waves/build-M0-c-04-fix-s17/all.txt
bash /home/user/maps-scratch/j2towns.sh $M $O/count 2 "${T[@]}" > $O/count.txt 2>&1; echo $? > $O/count.rc
echo THROUGH
