echo $$ > /home/user/maps-scratch/waves/check-M0-c-04/s20/chain.pid
# check/M0-c-04-close-s20's chain: NEAR at full strength (and its red files on the base), the scan tests (tree and base), the
# mutants, the census (tree and base), districts at 1 000 (and its red files on the base).
# Re-entrant: a step with its exit code on disk is not run again.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s20
T=/home/user/maps-architecture/plat
B=/home/user/maps-architecture/tools/test_budget.py
NEAR=/home/user/maps-architecture/tools/session/near.sh
L=packages/layout/test
SCANS="packages/layout/test/growth packages/layout/test/siting packages/layout/test/pipeline packages/layout/test/districts"

# The red files of a near.sh run in the tree, run once more on the round's base (my copy) under the same seed:
# replay <tree out dir> <base out dir> <step name>. Expected red there: the exit code is informative.
replay() {
  [ -f "$D/$3.rc" ] && return 0
  python3 "$D/redfiles.py" "$1" > "$D/$3.files"
  list=""
  while read -r f; do
    if [ -n "$f" ] && [ -f "$D/base/$f" ]; then list="$list $f"; fi
  done < "$D/$3.files"
  if [ -z "$list" ]; then
    echo "no red file that the base has" > "$D/$3.log"; echo 0 > "$D/$3.rc"; return 0
  fi
  W=$(python3 "$B")
  # shellcheck disable=SC2086
  PLAT_FUZZ_SEED=$(cat "$1/seed") bash "$NEAR" "$D/base" "$2" "$W" $list > "$D/$3.log" 2>&1; echo $? > "$D/$3.rc"
}

cd "$T" || exit 2
# 1. NEAR, full strength (PLAT_FUZZ_RUNS unset), in the tree.
unset PLAT_FUZZ_RUNS
if [ ! -f "$D/near.rc" ]; then
  W=$(python3 "$B")
  bash "$NEAR" "$T" "$D/near" "$W" $L/growth/s5ab $L/pipeline/base $L/districts/outline-towns.test.ts $L/districts/loose-check.test.ts $L/districts/q133.test.ts $L/districts/ribbon-towns.test.ts $L/districts/ribbon.test.ts $L/districts/perimeter.test.ts $L/growth/s5cd/ribbon.test.ts $L/enceinte/bend.test.ts packages/testkit/test/edge/ep01-s6-s8.test.ts packages/testkit/test/edge/repins.test.ts > "$D/near.log" 2>&1; echo $? > "$D/near.rc"
fi
# 1b. NEAR's red files on the base, same seed, full strength.
replay "$D/near" "$D/near-base" near-base
cd "$T" || exit 2
# 2. The scan tests (J812): the test files of layout's growth, siting, pipeline and districts that read sources from disk, at 1 000.
if [ ! -f "$D/scantests.rc" ]; then
  W=$(python3 "$B")
  # shellcheck disable=SC2046,SC2086
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261226 corepack pnpm exec vitest run --maxWorkers="$W" --reporter=default --reporter=json --outputFile="$D/scantests.json" $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' $SCANS) > "$D/scantests.log" 2>&1; echo $? > "$D/scantests.rc"
fi
# 2b. The same scan tests on the base.
if [ ! -f "$D/scantests-base.rc" ]; then
  cd "$D/base" || exit 2
  W=$(python3 "$B")
  # shellcheck disable=SC2046,SC2086
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261226 corepack pnpm exec vitest run --maxWorkers="$W" --reporter=default --reporter=json --outputFile="$D/scantests-base.json" $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' $SCANS) > "$D/scantests-base.log" 2>&1; echo $? > "$D/scantests-base.rc"
  cd "$T" || exit 2
fi
# 3. The mutants: three queues, each in its own mirror at one worker.
if [ ! -f "$D/mutants.rc" ]; then
  bash "$D/mutq.sh" "$D/m0" M1a M2a M3a M4a M5a M1d1 M2d M3d M4d M5d M3g > "$D/mut/q0.log" 2>&1 &
  P0=$!
  bash "$D/mutq.sh" "$D/m1" M1b M2b M3b M4b M5b M1d2 M2e M3e M5e M5g M3h > "$D/mut/q1.log" 2>&1 &
  P1=$!
  bash "$D/mutq.sh" "$D/m2" M1c M2c M3c M4c M5c M3f M5f M5h M3i > "$D/mut/q2.log" 2>&1 &
  P2=$!
  wait $P0; wait $P1; wait $P2
  python3 "$D/mutsum.py" > "$D/mutants.tsv" 2>&1
  if grep -q PENDING "$D/mutants.tsv"; then echo 1 > "$D/mutants.rc"; else echo 0 > "$D/mutants.rc"; fi
fi
# 4. The census, tree then base: one record a town.
TOWNS="$(for i in $(seq 1 45); do echo river:$i; done; for i in $(seq 1 20); do echo relief-60:$i; done; for i in $(seq 1 12); do echo flat:$i; echo coarse:$i; done; for i in 1 3 11 16 79; do echo relief-3000:$i; done; for i in $(seq 1 24); do echo small:$i; done; for i in 76 84 91 190 207 413; do echo river:$i; done; echo bend:2)"
if [ ! -f "$D/census-tree.rc" ]; then
  W=$(python3 "$B"); mkdir -p "$D/census-tree"; cd "$T" || exit 2
  echo "$TOWNS" | xargs -P "$W" -n 5 corepack pnpm exec tsx --conditions=plat-source "$D/ctown.mts" "$T" "$D/census-tree" > "$D/census-tree.log" 2>&1
  [ "$(find "$D/census-tree" -name '*.json' | wc -l)" -eq 125 ]; echo $? > "$D/census-tree.rc"
fi
if [ ! -f "$D/census-base.rc" ]; then
  W=$(python3 "$B"); mkdir -p "$D/census-base"; cd "$D/base" || exit 2
  echo "$TOWNS" | xargs -P "$W" -n 5 corepack pnpm exec tsx --conditions=plat-source "$D/ctown.mts" "$D/base" "$D/census-base" > "$D/census-base.log" 2>&1
  [ "$(find "$D/census-base" -name '*.json' | wc -l)" -eq 125 ]; echo $? > "$D/census-base.rc"
fi
# 5. M0-e-04's districts folder whole at 1 000 (perimeter.ts is on loan to the round), and its red files on the base.
cd "$T" || exit 2
export PLAT_FUZZ_RUNS=1000
if [ ! -f "$D/districts.rc" ]; then
  W=$(python3 "$B")
  bash "$NEAR" "$T" "$D/districts" "$W" $L/districts > "$D/districts.log" 2>&1; echo $? > "$D/districts.rc"
fi
replay "$D/districts" "$D/districts-base" districts-base
# 6. EP-01/S6 at its 1 000 seeds (LINE 3 (f); the refusal census of that family): zero-area and self-touching on the tree's source
# (in the mirror m0, restored and compared, so that nothing is written into the tree), zero-area on the base. One process each.
unset PLAT_FUZZ_RUNS
for f in packages/layout/src/growth/mainRoads.ts packages/layout/src/growth/boundary.ts packages/layout/src/pipeline/base.ts packages/layout/src/districts/perimeter.ts packages/layout/src/growth/capacity.ts; do
  for m in m0 m1 m2; do cmp "$D/$m/$f" "$T/$f" || echo "MIRROR NOT CLEAN $m $f"; done
done > "$D/mirrors-clean.txt" 2>&1
ep() {
  [ -f "$D/ep-$3.rc" ] && return 0
  cd "$1" || return 2
  PLAT_EDGE_SEEDS=1000 PLAT_EDGE_LOG="$D/ep-$3.runs" corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$D/ep-$3.json" packages/testkit/test/edge/ep01-s6-s8.test.ts -t "$2" > "$D/ep-$3.log" 2>&1; echo $? > "$D/ep-$3.rc"
}
if [ ! -s "$D/mirrors-clean.txt" ]; then
  ep "$D/m0" 'EP-01/S6/zero-area' tree-zero-area &
  E0=$!
  ep "$D/m0" 'EP-01/S6/self-touching' tree-self-touching &
  E1=$!
  ep "$D/base" 'EP-01/S6/zero-area' base-zero-area &
  E2=$!
  wait $E0; wait $E1; wait $E2
fi
touch /home/user/maps-scratch/waves/check-M0-c-04/s20/chain.done
