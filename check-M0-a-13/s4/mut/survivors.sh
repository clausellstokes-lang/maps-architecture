#!/bin/bash
# the survivors against (2) the folder at full strength and (3) the warp-using tests outside it at 1 000 (MIRROR only)
D=/home/user/maps-scratch/waves/check-M0-a-13/s4
cd $D || exit 1
MUT_TAG=-near MUT_RUNS=10000 MUT_SEED=20261225 MUT_FILES="packages/kernel/test/warp" python3 tools/mutate.py L1f L1i L2d L3f > mut/survivors-near.out 2>&1
MUT_TAG=-rel MUT_RUNS=1000 MUT_SEED=20261225 MUT_FILES="packages/kernel/test/invariants/fuzz.test.ts packages/kernel/test/invariants/fixtures.test.ts packages/kernel/test/tx/savepoint.test.ts packages/kernel/test/tx/shape.test.ts packages/kernel/test/tx/oracle.test.ts packages/kernel/test/tx/runs.test.ts packages/kernel/test/facade/facade.test.ts packages/testkit/test/runner packages/testkit/test/fuzz/shapes.test.ts packages/testkit/test/constructive packages/layout/test/growth/s5ab/held.test.ts" python3 tools/mutate.py control L1f L1i L2d L3f > mut/survivors-rel.out 2>&1
touch mut/survivors.done
