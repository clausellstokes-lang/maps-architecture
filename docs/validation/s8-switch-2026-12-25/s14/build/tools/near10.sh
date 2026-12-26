#!/bin/bash
export PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=20261226
cd /home/user/maps-architecture
bash tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/M0-b-03/s14/near10 3 packages/layout/test/infill packages/layout/test/fields packages/layout/test/pipeline packages/testkit/test/ladders packages/testkit/test/layout > /home/user/maps-scratch/waves/M0-b-03/s14/near10.out 2>&1
echo $? > /home/user/maps-scratch/waves/M0-b-03/s14/near10.rc
bash tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/M0-b-03/s14/near10b 3 bench/test/plan-first packages/tables/test bench/test/bentcut bench/test/fusion bench/test/ladder-coverage > /home/user/maps-scratch/waves/M0-b-03/s14/near10b.out 2>&1
echo $? > /home/user/maps-scratch/waves/M0-b-03/s14/near10b.rc
