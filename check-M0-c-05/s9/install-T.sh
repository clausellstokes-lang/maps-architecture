#!/usr/bin/env bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-05/s9
cd $D/T/plat || exit 2
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile > $D/install-T.log 2>&1; echo $? > $D/install-T.rc
touch $D/install-T.done
