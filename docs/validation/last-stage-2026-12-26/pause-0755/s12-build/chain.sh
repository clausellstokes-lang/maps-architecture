#!/bin/bash
echo $$ > /home/user/maps-scratch/waves/build-M0-c-03-s12/chain.pid
D=/home/user/maps-scratch/waves/build-M0-c-03-s12; R=/home/user/maps-architecture; P=$R/plat
B() { python3 $R/tools/test_budget.py; }
until [ -e $D/mut.done ]; do sleep 3; done
cd $R
[ -e $D/near.rc ] || { bash tools/session/near.sh $P $D/near "$(B)" packages/layout/test/backbone > $D/near.log 2>&1; echo $? > $D/near.rc; }
until [ -e $D/lay.done ] && [ -e $D/lay2.done ]; do sleep 3; done
[ -e $D/nb.rc ] || { PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash tools/session/near.sh $P $D/nb "$(B)" packages/layout/test/growth packages/layout/test/pipeline packages/layout/test/districts > $D/nb.log 2>&1; echo $? > $D/nb.rc; }
touch $D/chain.done
