echo $$ > /home/user/maps-scratch/waves/check-M0-c-04/s15/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s15
T=/home/user/maps-architecture/plat
until [ -e $D/control/control.done ]; do sleep 10; done
# 1. the checker's own mutants, three mirrors (m1, m2, m3), one worker each; one verdict file a mutant
python3 /home/user/maps-architecture/tools/test_budget.py --mutants > $D/budget-mutants.txt 2>&1
M=$(cat $D/budget-mutants.txt)
printf '%s\n' 'm1 a M1c2,M2c,M3b,M4f,M1a,M1b,M1c,M1e,M1h,M2a,M2b,M2d,M2e,M3a,M3d,M3e' 'm2 b M1d,M2f,M3c,M4j,M3f,M3g,M3h,M3j,M3k,M3l,M4a,M4b,M4c,M4d,M4e,M4g' 'm3 c M1f,M1g,M3i,M4o,M4h,M4i,M4k1,M4l,M4m,M4n,M4p,M5a1,M5a2,M5b,M5c' > $D/mut.groups
xargs -P "$M" -L 1 bash -c 'python3 /home/user/maps-scratch/waves/check-M0-c-04/s15/mut.py /home/user/maps-scratch/waves/check-M0-c-04/s15/$0/plat /home/user/maps-scratch/waves/check-M0-c-04/s15/mut $2 > /home/user/maps-scratch/waves/check-M0-c-04/s15/mut-$1.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-04/s15/mut-$1.rc' < $D/mut.groups
# 2. the census on the tree (84 towns to S6, 10 to S8) and on the plain mirror P (the four lines off), one process a derivation
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
bash $D/census-run.sh $T $D/census.list $D/census-tree $W > $D/census-tree.log 2>&1; echo $? > $D/census-tree.rc
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
bash $D/census-run.sh $T $D/census-s8.list $D/census-s8 $W > $D/census-s8.log 2>&1; echo $? > $D/census-s8.rc
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
bash $D/census-run.sh $D/P/plat $D/census.list $D/census-plain $W > $D/census-plain.log 2>&1; echo $? > $D/census-plain.rc
# 3. NEAR at full strength in the tree
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
cd /home/user/maps-architecture
bash /home/user/maps-architecture/tools/session/near.sh $T $D/near $W packages/layout/test/growth packages/layout/test/districts packages/layout/test/pipeline/base > $D/near.log 2>&1; echo $? > $D/near.rc
# 4. the tests that read sources from disk (J812), at 1000 runs, NEAR's seed
cd $T
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=$(cat $D/near/seed) corepack pnpm exec vitest run --maxWorkers=$W packages/layout/test/growth/s5cd/locator.test.ts packages/layout/test/growth/s5ab/guards.test.ts > $D/scan1000.log 2>&1; echo $? > $D/scan1000.rc
# 5. every red file of NEAR alone, at its seed: in the tree and in the plain mirror
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
python3 $D/reds.py $D/near $D/reds $W > $D/reds.log 2>&1; echo $? > $D/reds.rc
# 6. the summary
python3 $D/sum.py > $D/sum.log 2>&1; echo $? > $D/sum.rc
touch /home/user/maps-scratch/waves/check-M0-c-04/s15/chain.done
