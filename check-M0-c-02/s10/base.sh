#!/usr/bin/env bash
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s10
cd $D/m1 || exit 2
corepack pnpm exec vitest run --maxWorkers=2 --reporter=default --reporter=json --outputFile=$D/base.json packages/layout/test/enceinte/laid.test.ts packages/layout/test/enceinte/words.test.ts packages/layout/test/enceinte/exact-lines.test.ts packages/layout/test/enceinte/strips.test.ts packages/layout/test/enceinte/fwall.test.ts packages/layout/test/enceinte/trace.test.ts packages/layout/test/enceinte/commit.test.ts > $D/base.log 2>&1; echo $? > $D/base.rc
touch $D/base.done
