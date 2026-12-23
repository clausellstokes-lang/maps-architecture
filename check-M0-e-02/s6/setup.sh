#!/bin/bash
S=/home/user/maps-scratch/waves/check-M0-e-02/s6
BASE=/home/user/maps-scratch/waves/check-M0-e-03/s7/mA/plat
for m in m1 m2 m3 mB; do bash $S/mkmirror.sh $m; done
for f in packages/site/src/hydro/index.ts packages/site/src/hydro/params.ts packages/site/src/hydro/strategy.ts; do cp $BASE/$f $S/mB/plat/$f; done
# pristine copies of the three sources for restoring after mutants
mkdir -p $S/pristine; for f in index.ts params.ts strategy.ts; do cp /home/user/maps-architecture/plat/packages/site/src/hydro/$f $S/pristine/$f; done
# the quick gates in the tree
cd /home/user/maps-architecture/plat
corepack pnpm install --frozen-lockfile > $S/logs/gate-install.log 2>&1; echo $? > $S/logs/gate-install.rc
corepack pnpm build > $S/logs/gate-build.log 2>&1; echo $? > $S/logs/gate-build.rc
corepack pnpm lint > $S/logs/gate-lint.log 2>&1; echo $? > $S/logs/gate-lint.rc
touch $S/setup.done
