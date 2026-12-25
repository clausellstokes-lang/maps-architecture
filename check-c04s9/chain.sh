echo $$ > /home/user/maps-scratch/waves/check-c04s9/chain.pid
# check/M0-c-04-close-s9: the closing check's chain. Re-entrant: a step whose .rc stands is not run again.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-c04s9
R=/home/user/maps-architecture
budget() { python3 $R/tools/test_budget.py; }
step() { n=$1; shift; [ -f "$D/$n.rc" ] && return 0; echo "$(date '+%H:%M:%S') start $n" >> "$D/chain.progress"; "$@" > "$D/$n.log" 2>&1; echo $? > "$D/$n.rc"; echo "$(date '+%H:%M:%S') end $n rc $(cat "$D/$n.rc")" >> "$D/chain.progress"; }
near_s5ab() { cd $R && bash tools/session/near.sh $D/m0 $D/near "$(budget)" packages/layout/test/growth/s5ab; }
scan1000() { cd $D/m0 && PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers="$(budget)" packages/layout/test/growth/s5cd/locator.test.ts packages/layout/test/growth/s5ab/guards.test.ts; }
extra10() { cd $D/m0 && PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 corepack pnpm exec vitest run --maxWorkers="$(budget)" --reporter=default --reporter=json --outputFile=$D/extra10.json packages/layout/test/siting/selection.test.ts packages/testkit/test/edge/rows.test.ts packages/testkit/test/edge/standing.test.ts packages/testkit/test/edge/coverage.test.ts; }
census_tree() { cd $D/cen && bash run.sh tree "$(budget)" list-A list-D list-C list-B; }
census_base() { cd $D/cen && bash run.sh base "$(budget)" list-C; }
mut() { cd $D/mut && python3 mutrun.py run "$1"; }
four10() { cd $R && PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=779804154 bash tools/session/near.sh $D/m0 $D/four "$(budget)" packages/layout/test/enceinte packages/layout/test/backbone packages/layout/test/growth packages/layout/test/pipeline; }
step near near_s5ab
step scan1000 scan1000
step extra10 extra10
step census-tree census_tree
step census-base census_base
step mut-p1 mut 1
step mut-p2 mut 2
step mut-p3 mut 3
step four four10
touch /home/user/maps-scratch/waves/check-c04s9/chain.done
