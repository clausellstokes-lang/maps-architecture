echo $$ > /home/user/maps-scratch/waves/build-M0-e-02-s7/chain/chain.pid
D=/home/user/maps-scratch/waves/build-M0-e-02-s7/chain
cd /home/user/maps-architecture/plat
W() { python3 /home/user/maps-architecture/tools/test_budget.py; }
step() { n=$1; shift; [ -e "$D/$n.rc" ] && return; "$@" > "$D/$n.log" 2>&1; echo $? > "$D/$n.rc"; }
step 01-install env PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 corepack pnpm install --frozen-lockfile
step 02-build corepack pnpm build
step 03-lint corepack pnpm lint
step 04-scan corepack pnpm scan
step 05-near corepack pnpm exec vitest run --maxWorkers=$(W) packages/site/test/hydro
step 06-scans env PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=1226202607 corepack pnpm exec vitest run --maxWorkers=$(W) $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/site/test)
step 07-list corepack pnpm exec vitest related --run --maxWorkers=$(W) --reporter=json --outputFile=$D/list.json -t '^__no_such_test__$' packages/site/src/hydro/ease.ts packages/site/src/hydro/params.ts packages/site/src/hydro/strategy.ts packages/site/src/hydro/trace.ts packages/site/src/hydro/index.ts
step 08-split python3 $D/split.py
for f in $D/related/???.txt; do
  k=$(basename $f .txt); [ -e "$D/related/$k.rc" ] && continue
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=1226202607 corepack pnpm exec vitest run --passWithNoTests --maxWorkers=$(W) --reporter=json --outputFile=$D/related/$k.json $(cat $f) > $D/related/$k.log 2>&1; echo $? > $D/related/$k.rc
done
step 09-fold python3 $D/fold.py
# each red file again on the tree before the round, same seed and runs
if [ -s $D/redfiles.txt ]; then
  cd /home/user/maps-scratch/waves/build-M0-e-02-s7/mB/plat
  step 10-base env PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=1226202607 corepack pnpm exec vitest run --passWithNoTests --maxWorkers=$(W) --reporter=json --outputFile=$D/base.json $(cat $D/redfiles.txt)
fi
touch /home/user/maps-scratch/waves/build-M0-e-02-s7/chain/chain.done
