#!/usr/bin/env bash
# near4.sh: the second chunk of near3.sh beside the first; NEAR at full strength on the final bytes
W=/home/user/maps-scratch/waves/build-M0-c-03-s8
echo $$ > $W/near4.pid
cd /home/user/maps-architecture
F=$(awk -F'\t' '$1=="chunk-001"{print $2}' $W/neigh-base/jobs.tsv)
( PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash tools/session/near.sh $W/base/plat $W/neigh-base2 1 $F > $W/neigh-base2.log 2>&1; touch $W/neigh-base2.done ) &
PLAT_FUZZ_SEED=326566654 bash tools/session/near.sh /home/user/maps-architecture/plat $W/near-final 1 packages/layout/test/backbone > $W/near-final.log 2>&1; touch $W/near-final.done
wait
