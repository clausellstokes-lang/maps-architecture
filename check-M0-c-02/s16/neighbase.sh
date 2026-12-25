echo $$ > /home/user/maps-scratch/waves/check-M0-c-02/s16/neighbase.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-02/s16
cd /home/user/maps-scratch/base-f5983c63/plat
T=packages/layout/test
PLAT_FUZZ_SEED=553005306 PLAT_FUZZ_RUNS=10 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$D/neigh-base.json" $T/backbone/water.test.ts $T/growth/s5ab/growth.test.ts $T/growth/s5ab/held-coarse.test.ts $T/growth/s5ab/held.test.ts $T/growth/s5ab/later-gates.test.ts $T/growth/s5ab/second-try.test.ts $T/growth/s5cd/city.test.ts $T/growth/s5cd/draws.test.ts $T/growth/s5cd/rim.test.ts $T/growth/s5cd/trim.test.ts $T/siting/decks.test.ts $T/siting/shore.test.ts $T/siting/stage-edge.test.ts > "$D/neigh-base.log" 2>&1; echo $? > "$D/neigh-base.rc"
touch "$D/neighbase.done"
