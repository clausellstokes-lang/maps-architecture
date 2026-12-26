#!/usr/bin/env bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s15
cd $D/m1/plat || exit 2
S=packages/layout/test/growth/s5ab
corepack pnpm exec vitest run --maxWorkers=3 --reporter=default --reporter=json --outputFile=$D/control/control.json $S/shares.test.ts $S/wallside.test.ts $S/clusters.test.ts $S/given-lanes.test.ts $S/top-up.test.ts $S/towns-named.test.ts $S/towns-flat.test.ts packages/layout/test/pipeline/base/table.test.ts $S/towns-river.test.ts $S/towns-relief-60.test.ts packages/layout/test/districts/ribbon-towns.test.ts $S/ribbon.test.ts $S/field-anew.test.ts $S/boundary.test.ts > $D/control/control.log 2>&1; echo $? > $D/control/control.rc
touch $D/control/control.done
