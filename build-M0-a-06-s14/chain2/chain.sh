echo $$ > /home/user/maps-scratch/waves/build-M0-a-06-s14/chain2/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
R=/home/user/maps-architecture; P=$R/plat; W=/home/user/maps-scratch/waves/build-M0-a-06-s14; D=$W/chain2
rm -f $D/chain.done; cd $P
b() { python3 $R/tools/test_budget.py; }
step() { n=$1; shift; [ -f $D/$n.rc ] && return 0; "$@" > $D/$n.log 2>&1; echo $? > $D/$n.rc; }
step install corepack pnpm install --frozen-lockfile
step lint corepack pnpm lint
step build corepack pnpm build
near() { bash $R/tools/session/near.sh $P $D/near $(b) packages/kernel/test/tx packages/kernel/test/invariants; }
step near near
export PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=51214
scantests() { corepack pnpm exec vitest run --maxWorkers=$(b) --reporter=default --reporter=json --outputFile=$D/scantests.json $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/kernel/test); }
step scantests scantests
for c in $D/rel/45.files $D/rel/*.files; do n=$(basename $c .files); [ -f $D/rel/$n.rc ] && continue
  corepack pnpm exec vitest run --passWithNoTests --maxWorkers=$(b) --reporter=default --reporter=json --outputFile=$D/rel/$n.json $(cat $c) > $D/rel/$n.log 2>&1; echo $? > $D/rel/$n.rc; done
cd $W/base/plat
redbase() { corepack pnpm exec vitest run --maxWorkers=$(b) --reporter=default --reporter=json --outputFile=$D/redbase/redbase.json bench/test/site/summary.test.ts packages/kernel/test/arr/bands/closing.test.ts packages/kernel/test/arr/bands/dryrun.test.ts packages/kernel/test/arr/bands/hardening-s15.test.ts packages/kernel/test/arr/bands/restage.test.ts packages/layout/test/growth/s5ab/held.test.ts packages/layout/test/growth/s5ab/q173.test.ts packages/layout/test/growth/s5cd/trim.test.ts; }
step redbase redbase
cd $P; (cd $P && sha256sum -c $D/final.sha256) > $D/bytes.log 2>&1; echo $? > $D/bytes.rc
touch $D/chain.done
