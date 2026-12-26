#!/usr/bin/env bash
# near2.sh: after near.sh, NEAR at full strength on the base, the same seed
W=/home/user/maps-scratch/waves/build-M0-c-03-s8
echo $$ > $W/near2.pid
while [ ! -e $W/near.done ]; do sleep 5; done
cd /home/user/maps-architecture
PLAT_FUZZ_SEED=326566654 bash tools/session/near.sh $W/base/plat $W/near-base 3 packages/layout/test/backbone > $W/near-base.log 2>&1; echo $? > $W/near-base.rc
touch $W/near2.done
