#!/usr/bin/env bash
# The gates of M0.md s3 step 3 on the tree (install, lint, build), then NEAR at full strength in the checker's mirror T,
# the scan test (files of s5cd that read sources from disk) at PLAT_FUZZ_RUNS=1000, the content scan, landed:verify.
echo $$ > /home/user/maps-scratch/waves/check-M0-c-05/s10/gates.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-05/s10
cd /home/user/maps-architecture/plat || exit 2
[ -f $D/g-install.rc ] || { PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile > $D/g-install.log 2>&1; echo $? > $D/g-install.rc; }
[ -f $D/g-lint.rc ] || { corepack pnpm lint > $D/g-lint.log 2>&1; echo $? > $D/g-lint.rc; }
[ -f $D/g-build.rc ] || { corepack pnpm build > $D/g-build.log 2>&1; echo $? > $D/g-build.rc; }
[ -f $D/g-verify.rc ] || { corepack pnpm landed:verify -- flow-7 --item M0-c-05 > $D/g-verify.log 2>&1; echo $? > $D/g-verify.rc; }
[ -f $D/g-scan.rc ] || { corepack pnpm scan > $D/g-scan.log 2>&1; echo $? > $D/g-scan.rc; }
touch $D/gates-fast.done
cd /home/user/maps-architecture || exit 2
[ -f $D/near.rc ] || { bash tools/session/near.sh $D/T/plat $D/near 3 packages/layout/test/growth/s5cd packages/testkit/test/layout/growth-s5cd > $D/near.log 2>&1; echo $? > $D/near.rc; }
cd $D/T/plat || exit 2
if [ ! -f $D/j/scan1000.rc ]; then
  FILES=$(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/growth/s5cd | sort | tr '\n' ' ')
  echo "$FILES" > $D/j/scan1000.files
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=$(cat $D/near/seed) corepack pnpm exec vitest run --maxWorkers=3 --reporter=default --reporter=json --outputFile=$D/j/scan1000.json $FILES > $D/j/scan1000.log 2>&1; echo $? > $D/j/scan1000.rc
fi
touch $D/gates.done
