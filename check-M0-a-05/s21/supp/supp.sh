echo $$ > /home/user/maps-scratch/waves/check-M0-a-05/s21/supp/chain.pid
# check/M0-a-05-close-s21, seat 2: the supplementary runs (each its log and exit code; three single processes side by side, one worker each).
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
export D=/home/user/maps-scratch/waves/check-M0-a-05/s21
export S=$D/supp
export FILES="src/insert/insertChain.ts src/insert/snapRound.ts src/insert/stretch.ts src/tx/relevel.ts test/insert/step3-5/shapeOracle.ts"
export ST=packages/kernel/test/insert/step3-5
export KILL="$ST/ownPoint.test.ts $ST/shapeOracle.test.ts $ST/snapRound.test.ts $ST/lifecycle.test.ts $ST/ownPoint.fuzz.test.ts $ST/insertChain.test.ts packages/kernel/test/tx/shape.test.ts"
export WIDE="$ST packages/kernel/test/faces/netRecord.test.ts packages/kernel/test/faces/loadSubdivision.fuzz.test.ts packages/kernel/test/tx/shape.test.ts packages/kernel/test/tx/removals.test.ts"
restore() { local f; for f in $FILES; do cp "$D/m0/plat/packages/kernel/$f" "$D/$1/plat/packages/kernel/$f"; done; }
vt() { # vt <mirror> <name> <env...> -- <files>
  local m=$1 n=$2; shift 2
  [ -f "$S/$n.rc" ] && return 0
  ( cd "$D/$m/plat" && env "$@" > "$S/$n.log" 2>&1 ); echo $? > "$S/$n.rc"
}
export -f restore vt
lane1() {
  restore m1; python3 "$S/mutx.py" "$D/m1/plat" c05 > "$S/c05.apply" 2>&1 && vt m1 c05 PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --project kernel --maxWorkers=1 --reporter=default --reporter=json --outputFile="$S/c05.json" $KILL
  restore m1; python3 "$S/mutx.py" "$D/m1/plat" x2 > "$S/x2.apply" 2>&1 && vt m1 x2 PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --project kernel --maxWorkers=1 --reporter=default --reporter=json --outputFile="$S/x2.json" $ST/ownPoint.fuzz.test.ts
  restore m1; python3 "$S/mutx.py" "$D/m1/plat" x3 > "$S/x3.apply" 2>&1 && vt m1 x3 PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --project kernel --maxWorkers=1 --reporter=default --reporter=json --outputFile="$S/x3.json" $ST/ownPoint.fuzz.test.ts
  restore m1; python3 "$S/mutx.py" "$D/m1/plat" x4 > "$S/x4.apply" 2>&1 && vt m1 x4 PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --project kernel --maxWorkers=1 --reporter=default --reporter=json --outputFile="$S/x4.json" $ST/ownPoint.fuzz.test.ts
  restore m1
}
lane2() {
  restore m2; python3 "$S/mutx.py" "$D/m2/plat" p05 > "$S/p05.apply" 2>&1 || return 0
  vt m2 p05-wide PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --project kernel --maxWorkers=1 --reporter=default --reporter=json --outputFile="$S/p05-wide.json" $WIDE
  vt m2 p05-full PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --project kernel --maxWorkers=1 $ST/ownPoint.fuzz.test.ts
  vt m2 p05-full2 PLAT_FUZZ_SEED=771204019 corepack pnpm exec vitest run --project kernel --maxWorkers=1 $ST/ownPoint.fuzz.test.ts
  restore m2
}
lane3() {
  vt mb base-buffer PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$S/base-buffer.json" packages/kernel/test/arr/booleans-buffers/buffer.test.ts
  ( cd /home/user/maps-architecture/plat && PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$S/tree-buffer.json" packages/kernel/test/arr/booleans-buffers/buffer.test.ts > "$S/tree-buffer.log" 2>&1 ); echo $? > "$S/tree-buffer.rc"
  vt mb base-q133 PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$S/base-q133.json" packages/layout/test/districts/q133.test.ts
  vt mb base-trim PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$S/base-trim.json" packages/layout/test/growth/s5cd/trim.test.ts
}
lane1 & P1=$!
lane2 & P2=$!
lane3 & P3=$!
wait $P1; wait $P2; wait $P3
touch /home/user/maps-scratch/waves/check-M0-a-05/s21/supp/chain.done
