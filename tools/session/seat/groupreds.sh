#!/bin/bash
# the base's own reds in the folders the first link's builder looks at: whole folders at a tenth of the usual strength, two processes
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
O=/home/user/maps-scratch/groupreds; mkdir -p "$O"; cd /home/user/wt-group/plat || exit 1
while [ ! -e /home/user/maps-scratch/groupcheck/all.done ]; do sleep 5; done
export PLAT_FUZZ_RUNS=10
run(){ n=$1; shift; corepack pnpm exec vitest run "$@" --testTimeout=900000 --maxWorkers=1 --reporter=json --outputFile="$O/$n.json" > "$O/$n.log" 2>&1; echo $? > "$O/$n.rc"; }
( run enceinte packages/layout/test/enceinte; run pipeline packages/layout/test/pipeline ) &
( run backbone packages/layout/test/backbone; run growth packages/layout/test/growth ) &
wait; touch "$O/all.done"
