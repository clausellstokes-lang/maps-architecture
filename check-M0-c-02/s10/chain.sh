echo $$ > /home/user/maps-scratch/waves/check-M0-c-02/s10/chain.pid
# check/M0-c-02-close-s10: the long runs, one after another; every step leaves its log and its exit code, a finished step is not run again.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s10
PL=/home/user/maps-architecture/plat
BUDGET=/home/user/maps-architecture/tools/test_budget.py
cd "$PL" || exit 2
# 0. the mutant sweep (mut.sh, two mirrors, started before the chain): waited for by its PID, never run beside a test run of the chain
while kill -0 "$(cat "$D/mut.pid")" 2>/dev/null; do sleep 15; done
# 1. the tests of enceinte that read sources from disk, at 1000 runs (J812)
if [ ! -f "$D/scan1000.rc" ]; then
  W=$(python3 "$BUDGET")
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers="$W" --reporter=default --reporter=json --outputFile="$D/scan1000.json" packages/layout/test/enceinte/sides.test.ts packages/layout/test/enceinte/fwall.test.ts packages/layout/test/enceinte/chord.test.ts packages/layout/test/enceinte/course.test.ts packages/layout/test/enceinte/frame.test.ts packages/layout/test/enceinte/ways.test.ts packages/layout/test/enceinte/crossing.test.ts packages/layout/test/enceinte/siteseeds.test.ts packages/layout/test/enceinte/exact-lines.test.ts > "$D/scan1000.log" 2>&1; echo $? > "$D/scan1000.rc"
fi
# 2. NEAR, the item's own folder at full strength (tools/session/near.sh: resumable, one rc a job under near/)
if [ ! -f "$D/near.rc" ]; then
  W=$(python3 "$BUDGET")
  bash /home/user/maps-architecture/tools/session/near.sh "$PL" "$D/near" "$W" packages/layout/test/enceinte > "$D/near.log" 2>&1; echo $? > "$D/near.rc"
fi
# 3. the bars with the nudge (S3's body written out, the slice made once): 41 towns, one record a town under nudge/
if [ ! -f "$D/nudge.rc" ]; then
  W=$(python3 "$BUDGET")
  NUDGE=1 xargs -P "$W" -L1 node_modules/.bin/tsx --conditions=plat-source "$D/probe/census.mts" "$D/nudge" < "$D/groups-nudge.txt" > "$D/nudge.log" 2>&1; echo $? > "$D/nudge.rc"
fi
# 4. the census, the checker's own 47 towns (S3's own run, untouched): one record a town under census/
if [ ! -f "$D/own.rc" ]; then
  W=$(python3 "$BUDGET")
  xargs -P "$W" -L1 node_modules/.bin/tsx --conditions=plat-source "$D/probe/census.mts" "$D/census" < "$D/groups-own.txt" > "$D/own.log" 2>&1; echo $? > "$D/own.rc"
fi
# 5. the census, a third of the builder's 403 towns and the towns it names (155)
if [ ! -f "$D/sample.rc" ]; then
  W=$(python3 "$BUDGET")
  xargs -P "$W" -L1 node_modules/.bin/tsx --conditions=plat-source "$D/probe/census.mts" "$D/census" < "$D/groups-sample.txt" > "$D/sample.log" 2>&1; echo $? > "$D/sample.rc"
fi
touch /home/user/maps-scratch/waves/check-M0-c-02/s10/chain.done
