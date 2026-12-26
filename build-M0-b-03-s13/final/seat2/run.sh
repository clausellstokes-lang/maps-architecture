O=/home/user/maps-scratch/waves/build-M0-b-03-s13/final/seat2
B=/home/user/maps-scratch/waves/build-M0-b-03-s13/base/plat
P=/home/user/maps-architecture/plat
w() { python3 /home/user/maps-architecture/tools/test_budget.py; }
cd $P
PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=709314513 corepack pnpm exec vitest run --maxWorkers=$(w) packages/kernel/test/faces/net.test.ts packages/kernel/test/faces/netLand.test.ts packages/kernel/test/tx/oracle.test.ts > $O/tree-kernel1000.log 2>&1; echo $? > $O/tree-kernel1000.rc
cd $B
for f in a b; do for s in 1 2 3 4 5; do
PLAT_BENCH_OUT=$O/base-$f-$s corepack pnpm bench -- bentcut-ng --phase $f --frame recorded --attempts 3 --seed $s --workers $(w) > $O/base-$f-$s.log 2>&1; echo $? > $O/base-$f-$s.rc
done; done
PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=20261225 corepack pnpm exec vitest run --maxWorkers=$(w) packages/layout/test/growth/s5cd/trim.test.ts bench/test/site/summary.test.ts > $O/base-declared.log 2>&1; echo $? > $O/base-declared.rc
touch $O/run.done
