#!/usr/bin/env bash
# near.sh: after the count, NEAR at full strength, the five neighbour folders at 10 runs, S1 to S5 of 216 towns on both sides
W=/home/user/maps-scratch/waves/build-M0-c-03-s8
echo $$ > $W/near.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/maps-architecture
while [ ! -e $W/count.done ]; do sleep 5; done
PLAT_FUZZ_SEED=326566654 bash tools/session/near.sh /home/user/maps-architecture/plat $W/near 3 packages/layout/test/backbone > $W/near.log 2>&1; echo $? > $W/near.rc
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash tools/session/near.sh /home/user/maps-architecture/plat $W/neigh 3 packages/layout/test/siting packages/layout/test/enceinte packages/layout/test/growth packages/layout/test/pipeline packages/layout/test/districts > $W/neigh.log 2>&1; echo $? > $W/neigh.rc
L=r60t:1-60,rivert:1-60,smallriver:1-60,river:1-10,river:21,flat:1-5,r3000t:1-20
for s in tree base; do UPTO=S5 bash $W/run.sh $s count.mts $W/s5-$s $L > $W/s5-$s.log 2>&1 & done; wait
touch $W/near.done
