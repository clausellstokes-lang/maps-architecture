#!/bin/bash
# the reds of the second arm's base in the four neighbour folders at ten runs, as M0-c-01 S9's builder ran them
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
for i in $(seq 1 90); do grep -q "build rc=" /home/user/maps-scratch/armb-land.log && break; sleep 5; done
grep "build rc=" /home/user/maps-scratch/armb-land.log
export PLAT_FUZZ_RUNS=10
bash /home/user/maps-architecture/tools/session/near.sh /home/user/wt-group/plat /home/user/maps-scratch/armb-near 3 packages/layout/test/enceinte packages/layout/test/growth/s5ab packages/layout/test/pipeline packages/layout/test/backbone > /home/user/maps-scratch/armb-near.log 2>&1
tail -3 /home/user/maps-scratch/armb-near.log
