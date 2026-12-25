echo $$ > /home/user/maps-scratch/waves/check-M0-c-01/chain.pid
D=/home/user/maps-scratch/waves/check-M0-c-01
P=/home/user/maps-architecture/plat
B=/home/user/maps-architecture/tools/test_budget.py
export D P
# 1. the mutants: one queue a mirror, one worker each, as many queues at a time as the budget prints (re-entrant: mut.py skips what has its .rc)
Q=$(python3 $B --mutants)
printf '%s\n' 1 2 3 | xargs -P "$Q" -I{} bash -c 'cd $D/m{} && python3 $D/mut.py $D/m{} $(cat $D/mut.q{}) > $D/mut-q{}.log 2>&1; echo $? > $D/mut-q{}.rc'
# 2. the scan tests of test/siting at 1000 (J812), in the tree
cd $P
if [ ! -f $D/scan1000.rc ]; then W=$(python3 $B); PLAT_FUZZ_SEED=1226172501 PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=$W packages/layout/test/siting/one-selection.test.ts packages/layout/test/siting/selection.test.ts > $D/scan1000.log 2>&1; echo $? > $D/scan1000.rc; fi
# 3. the census: one process a job, one record a town (a record that exists is not derived again)
W=$(python3 $B)
xargs -P "$W" -I{} bash -c 'set -- {}; s=$1; shift; TWICE=$([ "$s" = own-s3 ] && echo 1 || echo 0) nice -n 5 $P/node_modules/.bin/tsx --conditions=plat-source $D/probe/town.mts $P $D/census/$s "$@" >> $D/census.log 2>&1' < $D/census.jobs
echo $? > $D/census.rc
touch $D/chain.done
