echo $$ > /home/user/maps-scratch/waves/s20-build/chain/chain.pid
cd /home/user/maps-architecture
# the two runs already live: wait for them, then the same script again (it does only what is missing) for its own log and exit code
for p in six near; do while kill -0 "$(cat /home/user/maps-scratch/waves/s20-build/$p.pid)" 2>/dev/null; do sleep 10; done; done
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
[ -e /home/user/maps-scratch/waves/s20-build/chain/six.rc ] || { PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/s20-build/six "$W" packages/layout/test/siting packages/layout/test/backbone packages/layout/test/enceinte packages/layout/test/growth packages/layout/test/pipeline packages/layout/test/districts > /home/user/maps-scratch/waves/s20-build/chain/six.log 2>&1; echo $? > /home/user/maps-scratch/waves/s20-build/chain/six.rc; }
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
[ -e /home/user/maps-scratch/waves/s20-build/chain/near.rc ] || { PLAT_FUZZ_SEED=2026122620 bash tools/session/near.sh /home/user/maps-architecture/plat /home/user/maps-scratch/waves/s20-build/near "$W" packages/layout/test/growth/s5ab packages/layout/test/pipeline/base packages/layout/test/districts/outline-towns.test.ts packages/layout/test/districts/ribbon.test.ts packages/layout/test/enceinte/bend.test.ts packages/testkit/test/edge/ep01-s6-s8.test.ts packages/testkit/test/edge/repins.test.ts > /home/user/maps-scratch/waves/s20-build/chain/near.log 2>&1; echo $? > /home/user/maps-scratch/waves/s20-build/chain/near.rc; }
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
bash /home/user/maps-scratch/waves/s20-build/census.sh /home/user/maps-scratch/s20-new/plat /home/user/maps-scratch/waves/s20-build/census-final "$W" > /home/user/maps-scratch/waves/s20-build/chain/census.log 2>&1; echo $? > /home/user/maps-scratch/waves/s20-build/chain/census.rc
touch /home/user/maps-scratch/waves/s20-build/chain/chain.done
