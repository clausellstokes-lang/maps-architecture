#!/bin/bash
S=/home/user/maps-scratch/waves/check-M0-a-06/s14
B=/home/user/maps-scratch/waves/build-M0-a-06-s14/base/plat
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
bash $S/mirror.sh tree; bash $S/mirror.sh base
for f in packages/kernel/src/tx/relevel.ts packages/kernel/src/invariants/rows.ts packages/kernel/src/invariants/whole.ts packages/kernel/test/invariants/fixtures.test.ts packages/kernel/test/tx/hardening.test.ts; do cp $B/$f $S/base/plat/$f; done
rm -f $S/base/plat/packages/kernel/test/tx/demotion.test.ts
for m in tree base; do ( cd $S/$m/plat && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile > $S/log/install-$m.log 2>&1; echo $? > $S/log/install-$m.rc ); done
touch $S/log/setup.done
