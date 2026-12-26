#!/bin/bash
# the seam's proof: with the cure everything at full strength; on the head (no cure) the three files at 1 000 runs
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; O=/home/user/maps-scratch/a05s18/seam2; mkdir -p $O
B=packages/kernel/test/arr/bands
(cd /home/user/wt-eh/plat && PLAT_S22_FULL=1 PLAT_S22_WATCH=0 PLAT_FUZZ_RUNS=10000 corepack pnpm exec vitest run --project kernel $B/ladderfuzz.test.ts > $O/full-cured.log 2>&1; echo $? > $O/full-cured.rc) &
(cd /home/user/wt-eh1/plat && PLAT_FUZZ_SEED=20261225 PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --project kernel $B/ladder.test.ts $B/ladderfuzz.test.ts > $O/head-ladders.log 2>&1; echo $? > $O/head-ladders.rc; PLAT_FUZZ_SEED=20261225 PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --project kernel $B/derived.test.ts -t "Q191's fixed case" > $O/head-derived.log 2>&1; echo $? > $O/head-derived.rc; corepack pnpm exec eslint $B/ladder.test.ts $B/ladderfuzz.test.ts $B/derived.test.ts > $O/eslint.log 2>&1; echo $? > $O/eslint.rc) &
wait
for f in full-cured head-ladders head-derived eslint; do echo "$f rc=$(cat $O/$f.rc)"; grep -aE "Tests |×" $O/$f.log | cut -c1-200; done
