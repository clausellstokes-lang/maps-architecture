echo $$ > /home/user/maps-scratch/waves/build-M0-b-03-s10/chain.pid
S=/home/user/maps-scratch/waves/build-M0-b-03-s10; R=/home/user/maps-architecture; P=$R/plat; cd $P
export PLAT_FUZZ_SEED=2026122310
step() { n=$1; shift; [ -f $S/$n.rc ] && return; "$@" > $S/$n.log 2>&1; echo $? > $S/$n.rc; }
step install env PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile
step lint corepack pnpm lint
step build corepack pnpm build
W=$(python3 $R/tools/test_budget.py)
step near bash $R/tools/session/near.sh $P $S/near $W packages/layout/test/infill/fabric packages/layout/test/infill/plan packages/testkit/test/layout/infill-fabric bench/test/plan-first
step relatedlist corepack pnpm exec vitest related --run -t '^__no_such_test__$' --reporter=json --outputFile=$S/related.json packages/layout/src/infill/plan/town.ts packages/layout/src/infill/plan/parts.ts
W=$(python3 $R/tools/test_budget.py)
step related env PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest related --run --passWithNoTests --maxWorkers=$W packages/layout/src/infill/plan/town.ts packages/layout/src/infill/plan/parts.ts
step scans env PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=$W $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/infill)
touch $S/chain.done
