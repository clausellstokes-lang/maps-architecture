echo $$ > /home/user/maps-scratch/waves/check-M0-c-01/tail.pid
# after the chain: relief-60 default 95 at CITY on the base (m4) and on the tree (m3); the second scan test at 1000
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-01
until [ -e $D/chain.done ]; do sleep 10; done
( cd $D/m4 && node_modules/.bin/tsx --conditions=plat-source $D/probe/town-base.mts $D/m4 $D/s95-base S5 relief60 95 > $D/s95-base.log 2>&1; echo $? > $D/s95-base.rc ) &
( cd $D/m3 && node_modules/.bin/tsx --conditions=plat-source $D/probe/town.mts $D/m3 $D/s95-tree S5 relief60 95 > $D/s95-tree.log 2>&1; echo $? > $D/s95-tree.rc ) &
( cd /home/user/maps-architecture/plat && PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=21801170 corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/siting/one-selection.test.ts packages/layout/test/siting/selection.test.ts > $D/after/scan-tests-2.log 2>&1; echo $? > $D/after/scan-tests-2.rc ) &
wait
touch /home/user/maps-scratch/waves/check-M0-c-01/tail.done
