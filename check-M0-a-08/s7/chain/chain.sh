#!/bin/bash
echo $$ > /home/user/maps-scratch/waves/check-M0-a-08/s7/chain/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
S=/home/user/maps-scratch/waves/check-M0-a-08/s7
D=/home/user/maps-scratch/waves/check-M0-a-08/s7/chain
export S D
budget() { python3 /home/user/maps-architecture/tools/test_budget.py; }
# one process a part: <name> <dir> <command…>; skipped when its rc is there
part() { local name=$1 dir=$2; shift 2; [ -f "$D/$name.rc" ] && return 0; ( cd "$dir" && "$@" ) > "$D/$name.log" 2>&1; echo $? > "$D/$name.rc"; }
export -f part
towns() { # <root> <size> <out>
  for k in 0 1 2; do part "towns-$3-$k" "$1" corepack pnpm exec tsx --conditions=plat-source "$S/probes/towns.mts" "$1" "$2" "$k" 3 "$S/towns/$3" & done; wait
}
# 1 — the towns (the STOP rule first: test size, then CITY after, then CITY base)
towns "$S/inst" test after-test
towns "$S/base" test base-test
part towns-compare-test "$S/mirror" corepack pnpm exec tsx "$S/probes/towns-compare.mts" test
towns "$S/inst" city after-city
towns "$S/base" city base-city
part towns-compare-city "$S/mirror" corepack pnpm exec tsx "$S/probes/towns-compare.mts" city
# 2 — the mutants (each its own rc under s7/mut/runs)
part mutants "$S/mutmirror" python3 "$S/mut/mutants.py" run
# 3 — own probes at size, three seeds side by side (one test file each)
for seed in 11 12 13; do part "probe-$seed" "$S/mirror" env PROBE_N=20000 PROBE_SEED=$seed corepack pnpm exec vitest run --maxWorkers=1 packages/testkit/test/zz-check/probe.test.ts & done; wait
# 4 — J812's scan tests at 1000, one run
if [ ! -f "$D/scan-tests.rc" ]; then
  cd "$S/mirror" && FILES=$(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/kernel/test/arr packages/testkit/test/kernel packages/testkit/test/runner | grep -v zz-check | sort | tr '\n' ' ')
  echo "$FILES" > "$D/scan-tests.files"
  part scan-tests "$S/mirror" env PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=$(budget) --reporter=default --reporter=json --outputFile="$D/scan-tests.json" $FILES
fi
# 5 — the refusal census: the runner's families at 10 000 on both trees, three processes at a time; the agreement's own draws at 1000 with counts
for prim in buffer offsetFace booleans insetRing tileRings; do for side in base mirror; do echo "census-$side-$prim $S/$side $prim"; done; done > "$D/census.jobs"
census1() { part "$1" "$2" corepack pnpm exec tsx --conditions=plat-source "$S/probes/census.mts" "$2" "$3" 10000 "$S/census/$1.json"; }
export -f census1
xargs -P "$(budget)" -L 1 bash -c 'census1 $0 $1 $2' < "$D/census.jobs"
part agree-mirror "$S/mirror" env PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_COUNTS="$S/census/agree-mirror.jsonl" corepack pnpm exec vitest run --maxWorkers=$(budget) packages/testkit/test/kernel/arr-booleans-buffers/agreement-booleans.test.ts packages/testkit/test/kernel/arr-booleans-buffers/agreement-buffer.test.ts packages/testkit/test/kernel/arr-booleans-buffers/agreement-faces.test.ts
part agree-base "$S/base" env PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_COUNTS="$S/census/agree-base.jsonl" corepack pnpm exec vitest run --maxWorkers=$(budget) packages/testkit/test/kernel/arr-booleans-buffers/agreement-booleans.test.ts packages/testkit/test/kernel/arr-booleans-buffers/agreement-buffer.test.ts packages/testkit/test/kernel/arr-booleans-buffers/agreement-faces.test.ts
# 6 — NEAR at full strength (resumable by itself)
if [ ! -f "$D/near.rc" ]; then
  cd /home/user/maps-architecture && PLAT_FUZZ_SEED=20261225 bash /home/user/maps-architecture/tools/session/near.sh "$S/mirror" "$D/near" "$(budget)" packages/kernel/test/arr/booleans-buffers packages/testkit/test/kernel/arr-booleans-buffers packages/kernel/test/arr/bands packages/testkit/test/kernel/arr-bands packages/testkit/test/runner packages/layout/test/districts/collinear.test.ts packages/layout/test/districts/q133.test.ts packages/layout/test/districts/stage.test.ts packages/kernel/test/tx/savepoint.test.ts packages/kernel/test/num/api-surface.test.ts > "$D/near.log" 2>&1; echo $? > "$D/near.rc"
fi
# 7 — RELATED@1000 in chunks of 12 under one seed
SRC="packages/kernel/src/arr/booleans.ts packages/kernel/src/arr/buffer.ts packages/kernel/src/arr/index.ts packages/kernel/src/arr/insetRing.ts packages/kernel/src/arr/kerb.ts packages/kernel/src/arr/offsetFace.ts packages/kernel/src/arr/onePass.ts packages/kernel/src/arr/tileRings.ts packages/kernel/src/arr/winding.ts packages/layout/src/enceinte/rungs.ts packages/testkit/src/invariants/constructive.ts packages/testkit/src/invariants/index.ts packages/testkit/src/invariants/primitives.ts packages/testkit/src/invariants/regionJudge.ts bench/src/profile/counts.ts"
part rel-list "$S/mirror" env PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest related --run --maxWorkers=$(budget) --reporter=json --outputFile="$D/rel-list.json" -t '^__no_such_test__$' $SRC
[ -f "$D/rel-files.txt" ] || python3 "$D/reds.py" chunks > "$D/rel-chunks.log" 2>&1
for f in "$D"/rel-[0-9][0-9].files; do
  n=$(basename "$f" .files)
  part "$n" "$S/mirror" env PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --passWithNoTests --maxWorkers=$(budget) --reporter=default --reporter=json --outputFile="$D/$n.json" $(cat "$f")
done
# 8 — the red files on the base at the same seed, then the tree-only reds alone at one worker
[ -f "$D/redfiles.log" ] || python3 "$D/reds.py" redfiles > "$D/redfiles.log" 2>&1
for f in "$D"/basered-[0-9][0-9].files; do
  [ -e "$f" ] || continue
  n=$(basename "$f" .files)
  part "$n" "$S/base" env PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --passWithNoTests --maxWorkers=$(budget) --reporter=default --reporter=json --outputFile="$D/$n.json" $(cat "$f")
done
[ -f "$D/lone.log" ] || python3 "$D/reds.py" lone > "$D/lone.log" 2>&1
for f in "$D"/lone-[0-9][0-9].files; do
  [ -e "$f" ] || continue
  n=$(basename "$f" .files)
  part "$n" "$S/mirror" env PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --passWithNoTests --maxWorkers=1 --reporter=default --reporter=json --outputFile="$D/$n.json" $(cat "$f")
done
python3 "$D/reds.py" report > "$D/reds-report.txt" 2>&1
touch /home/user/maps-scratch/waves/check-M0-a-08/s7/chain/chain.done
