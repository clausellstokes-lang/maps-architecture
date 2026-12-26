#!/bin/bash
# near-l137.sh : whole folders the 136th and 137th landings reach, on the merged tree fe859b20f
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; cd /home/user/wt-eh/plat && corepack pnpm build > /home/user/maps-scratch/b137.log 2>&1; echo "build $?"
K=packages/kernel/test; PLAT_FUZZ_RUNS=1000 bash /home/user/maps-architecture/tools/session/near.sh /home/user/wt-eh/plat /home/user/maps-scratch/near-l137 3 $K/insert $K/tx $K/faces $K/index $K/invariants $K/io $K/arr/bands packages/layout/test/infill/plan bench/test/plan-first > /home/user/maps-scratch/near-l137.log 2>&1; echo "near $?"; tail -30 /home/user/maps-scratch/near-l137.log | cut -c1-260
