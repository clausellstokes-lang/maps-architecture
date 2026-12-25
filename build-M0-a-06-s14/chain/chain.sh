echo $$ > /home/user/maps-scratch/waves/build-M0-a-06-s14/chain/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
R=/home/user/maps-architecture; P=$R/plat; W=/home/user/maps-scratch/waves/build-M0-a-06-s14; D=$W/chain
rm -f $D/chain.done; cd $P
b() { python3 $R/tools/test_budget.py; }
step() { n=$1; shift; [ -f $D/$n.rc ] && return 0; "$@" > $D/$n.log 2>&1; echo $? > $D/$n.rc; }
step install corepack pnpm install --frozen-lockfile
step lint corepack pnpm lint
step build corepack pnpm build
step scan corepack pnpm scan
near() { bash $R/tools/session/near.sh $P $D/near $(b) packages/kernel/test/tx packages/kernel/test/invariants; }
step near near
F="packages/kernel/src/tx/relevel.ts packages/kernel/src/invariants/whole.ts packages/kernel/src/invariants/rows.ts"
list() { PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest related --run --maxWorkers=$(b) -t '^__no_such_test__$' --reporter=json --outputFile=$D/rel/list.json $F; }
step list list
[ -s $D/rel/files ] || python3 - $D <<'PY'
import json,sys
D=sys.argv[1]; d=json.load(open(D+'/rel/list.json')); f=sorted({t['name'].split('/plat/')[-1] for t in d['testResults']})
for i in range(0,len(f),12): open(f'{D}/rel/{i//12:02d}.files','w').write(' '.join(f[i:i+12]))
open(D+'/rel/files','w').write('\n'.join(f)+'\n')
PY
export PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=51214
scantests() { corepack pnpm exec vitest run --maxWorkers=$(b) --reporter=default --reporter=json --outputFile=$D/scantests.json $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/kernel/test); }
step scantests scantests
for c in $D/rel/*.files; do n=$(basename $c .files); [ -f $D/rel/$n.rc ] && continue
  corepack pnpm exec vitest run --passWithNoTests --maxWorkers=$(b) --reporter=default --reporter=json --outputFile=$D/rel/$n.json $(cat $c) > $D/rel/$n.log 2>&1; echo $? > $D/rel/$n.rc; done
unset PLAT_FUZZ_RUNS PLAT_FUZZ_SEED
step lint2 corepack pnpm lint
step build2 corepack pnpm build
touch $D/chain.done
