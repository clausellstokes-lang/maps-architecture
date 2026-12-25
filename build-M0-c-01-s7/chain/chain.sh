echo $$ > /home/user/maps-scratch/waves/build-M0-c-01-s7/chain/chain.pid
D=/home/user/maps-scratch/waves/build-M0-c-01-s7/chain; export PATH=/root/.local/bin:/opt/node24/bin:$PATH
# the scan tests (J812) at 1000 first, then RELATED@1000 by chunks of 12 files, as many at once as the budget prints, one worker each
if [ ! -f $D/scan.rc ]; then cd /home/user/maps-architecture/plat; PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=$(cat $D/seed) corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/siting/one-selection.test.ts packages/layout/test/siting/selection.test.ts > $D/scan.log 2>&1; echo $? > $D/scan.rc; fi
W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
ls $D/rel | grep -E '^chunk-[0-9]+$' | xargs -P $W -I{} bash $D/run1.sh {}
touch $D/chain.done
