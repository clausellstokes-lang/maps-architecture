echo $$ > /home/user/maps-scratch/waves/build-M0-b-03-s10/chain.pid
S=/home/user/maps-scratch/waves/build-M0-b-03-s10; R=/home/user/maps-architecture; P=$R/plat; cd $P
step() { n=$1; shift; [ -f $S/$n.rc ] && return; "$@" > $S/$n.log 2>&1; echo $? > $S/$n.rc; }
step install2 env PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile
step lint2 corepack pnpm lint
step build2 corepack pnpm build
W=$(python3 $R/tools/test_budget.py)
{ for t in town-integrated-river; do echo "near-$t full bench/test/plan-first/$t.test.ts"; done
  echo "near-layout full packages/layout/test/infill/plan/town.test.ts"
  for t in town-fusion-river town-integrated-river town-integrated town-fusion; do echo "rel-$t 1000 bench/test/plan-first/$t.test.ts"; done
  echo "rel-layout 1000 packages/layout/test/infill/plan/town.test.ts"; } | xargs -P $W -L 1 bash $S/part.sh
W=$(python3 $R/tools/test_budget.py)
step scans env PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=2026122310 corepack pnpm exec vitest run --maxWorkers=$W $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test/infill)
touch $S/chain2.done
