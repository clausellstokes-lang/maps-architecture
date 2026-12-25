echo $$ > /home/user/maps-scratch/waves/check-M0-c-05/s9/chain2.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-05/s9
S=packages/layout/test/growth/s5cd
mkdir -p $D/j $D/census/T $D/census/B $D/fuzz/T $D/fuzz/B
job() { # <name> <command...>
  local n=$1; shift
  [ -f "$D/j/$n.rc" ] && return 0
  bash -c "$*" > "$D/j/$n.log" 2>&1; echo $? > "$D/j/$n.rc"
}
export -f job; export D S
cat > $D/j/jobs.txt <<'J'
job mutA "bash $D/run_mut.sh M1 L1-01 L1-04 L1-07 L1-10 L1-13 L1-16 L1-19 L1-22 L1-25 L2-01 L2-04 L2-07 L2-10 L2-13 L2-16 L2-19 L3-03 L5-02 "
job mutB "bash $D/run_mut.sh M2 L1-02 L1-05 L1-08 L1-11 L1-14 L1-17 L1-20 L1-23 L1-26 L2-02 L2-05 L2-08 L2-11 L2-14 L2-17 L3-01 L3-04 "
job mutC "bash $D/run_mut.sh M3 L1-03 L1-06 L1-09 L1-12 L1-15 L1-18 L1-21 L1-24 L1-27 L2-03 L2-06 L2-09 L2-12 L2-15 L2-18 L3-02 L5-01 "
job control "bash $D/run_mut.sh T control"
job basered "cd $D/B/plat && PLAT_FUZZ_SEED=671908856 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/j/basered.json $S/capacity.test.ts $S/city.test.ts $S/draws.test.ts $S/rim.test.ts $S/seeds.test.ts $S/trim.test.ts"
job basenew "cd $D/B/plat && PLAT_FUZZ_SEED=671908856 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/j/basenew.json packages/testkit/test/layout/growth-s5cd/intermediates.test.ts packages/testkit/test/layout/growth-s5cd/bar-1.test.ts bench/test/fusion/derive.test.ts $S/legality.test.ts $S/growth.test.ts"
job scan1000 "cd $D/T/plat && PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=671908856 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/j/scan1000.json $S/locator.test.ts"
job fuzzT "cd $D/T/plat && CK_OUT=$D/fuzz/T CK_FROM=0 CK_N=8000 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zzcheck/fuzz.test.ts"
job fuzzB "cd $D/B/plat && CK_OUT=$D/fuzz/B CK_FROM=0 CK_N=8000 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zzcheck/fuzz.test.ts"
job cenTflat "cd $D/T/plat && CK_OUT=$D/census/T CK_FAMILY=flat CK_SEEDS=86,31,1-40 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zzcheck/census.test.ts"
job cenBflat "cd $D/B/plat && CK_OUT=$D/census/B CK_FAMILY=flat CK_SEEDS=86,31,1-40 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zzcheck/census.test.ts"
job cenTplain "cd $D/T/plat && CK_OUT=$D/census/T CK_FAMILY=plain CK_SEEDS=1-45 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zzcheck/census.test.ts"
job cenBplain "cd $D/B/plat && CK_OUT=$D/census/B CK_FAMILY=plain CK_SEEDS=1-45 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zzcheck/census.test.ts"
job cenTriver "cd $D/T/plat && CK_OUT=$D/census/T CK_FAMILY=river CK_SEEDS=1-8 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zzcheck/census.test.ts"
job cenBriver "cd $D/B/plat && CK_OUT=$D/census/B CK_FAMILY=river CK_SEEDS=1-8 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/zzcheck/census.test.ts"
J
xargs -P 3 -I{} bash -c '{}' < $D/j/jobs.txt
touch $D/chain2.done
