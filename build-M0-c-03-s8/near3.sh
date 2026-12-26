#!/usr/bin/env bash
# near3.sh: the neighbour files with a red not on the list, on the base at the same strength and seed
W=/home/user/maps-scratch/waves/build-M0-c-03-s8
echo $$ > $W/near3.pid
cd /home/user/maps-architecture
L=packages/layout/test/growth
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash tools/session/near.sh $W/base/plat $W/neigh-base 1 $L/s5ab/towns-relief-60.test.ts $L/s5ab/later-bank.test.ts $L/s5ab/later-towns.test.ts $L/s5cd/capacity.test.ts $L/s5cd/edge.test.ts $L/s5cd/prune.test.ts $L/s5cd/rim.test.ts $L/s5cd/seeds.test.ts $L/s5cd/trim.test.ts packages/layout/test/siting/selection.test.ts > $W/neigh-base.log 2>&1; echo $? > $W/neigh-base.rc
