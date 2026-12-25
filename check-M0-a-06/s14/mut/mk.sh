#!/bin/bash
S=/home/user/maps-scratch/waves/check-M0-a-06/s14
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
for m in m1 m2; do sed "s|mkdir -p \$S/\$1/plat|mkdir -p \$S/\$1/plat|" $S/mirror.sh > /dev/null; bash $S/mirror.sh $m; ( cd $S/$m/plat && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile > $S/log/install-$m.log 2>&1; echo $? > $S/log/install-$m.rc ); done
touch $S/log/mk.done
