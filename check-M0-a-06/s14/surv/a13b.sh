#!/bin/bash
# survivor A13 (applied in m1) against a subset of RELATED@1000: the three NEAR files the mirror could not collect, and every test file outside test/tx that reaches a removal writer or the tx fuzz
S=/home/user/maps-scratch/waves/check-M0-a-06/s14
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
echo $$ > $S/surv/a13b.pid
cd $S/m1/plat || exit 2
F="packages/kernel/test/tx/forms.test.ts packages/kernel/test/tx/savepoint.test.ts packages/kernel/test/tx/write-door.test.ts"
corepack pnpm exec vitest run --maxWorkers=2 --reporter=default --reporter=json --outputFile=$S/surv/A13-near3.json $F > $S/surv/A13-near3.log 2>&1; echo $? > $S/surv/A13-near3.rc
R="packages/model/test/digest/model.test.ts packages/kernel/test/warp/fixtures.test.ts packages/kernel/test/facade/facade.test.ts packages/kernel/test/arena/registry-version.test.ts packages/kernel/test/digest/levelDigest.test.ts packages/kernel/test/invariants packages/kernel/test/insert/step3-5/insertChain.test.ts packages/kernel/test/insert/step3-5/lifecycle.test.ts packages/kernel/test/insert/step3-5/reentry.test.ts packages/kernel/test/faces/claim.test.ts packages/kernel/test/faces/net.test.ts packages/layout/test/growth/s5cd/trim.test.ts packages/layout/test/pipeline/core/runner.test.ts packages/testkit/test/determinism/renumber.test.ts packages/testkit/test/layout/infill-fabric packages/testkit/test/constructive packages/testkit/test/runner packages/testkit/test/fuzz packages/testkit/test/edge bench/test/site/hand.test.ts packages/kernel/test/io/roundtrip.test.ts packages/kernel/test/io/digests.test.ts packages/kernel/test/warp/bfuzz.test.ts"
PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=51214 corepack pnpm exec vitest run --maxWorkers=2 --reporter=default --reporter=json --outputFile=$S/surv/A13-rel.json $R > $S/surv/A13-rel.log 2>&1; echo $? > $S/surv/A13-rel.rc
touch $S/surv/a13b.done
