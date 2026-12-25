echo $$ > /home/user/maps-scratch/waves/check-M0-a-06/s14/chain/chain.pid
# check/M0-a-06-close-s14: the gates on the TREE (plat/), re-entrant: a step with its .rc is never run again.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
R=/home/user/maps-architecture; P=$R/plat; S=/home/user/maps-scratch/waves/check-M0-a-06/s14; D=$S/chain
rm -f $D/chain.done; cd $P || exit 2
b() { python3 $R/tools/test_budget.py; }
step() { n=$1; shift; [ -f $D/$n.rc ] && return 0; "$@" > $D/$n.log 2>&1; echo $? > $D/$n.rc; }
SIX="packages/kernel/src/tx/relevel.ts packages/kernel/src/invariants/whole.ts packages/kernel/src/invariants/rows.ts packages/kernel/test/tx/demotion.test.ts packages/kernel/test/tx/hardening.test.ts packages/kernel/test/invariants/fixtures.test.ts"
[ -f $D/bytes.sha256 ] || sha256sum $SIX > $D/bytes.sha256
# NEAR first (the run most likely to fail), full strength, its own seed
near() { PLAT_FUZZ_SEED=612251 bash $R/tools/session/near.sh $P $D/near $(b) packages/kernel/test/tx packages/kernel/test/invariants; }
step install corepack pnpm install --frozen-lockfile
step near near
step lint corepack pnpm lint
step build corepack pnpm build
export PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=77031
scantests() { corepack pnpm exec vitest run --maxWorkers=$(b) --reporter=default --reporter=json --outputFile=$D/scantests.json $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/kernel/test); }
step scantests scantests
# RELATED@1000: its own file list, collected once, in chunks of 12
rellist() { corepack pnpm exec vitest related --run --reporter=json --outputFile=$D/rel/list.json -t '^__no_such_test__$' packages/kernel/src/tx/relevel.ts packages/kernel/src/invariants/whole.ts packages/kernel/src/invariants/rows.ts; }
step rellist rellist
if [ ! -f $D/rel/split.done ]; then
  python3 - $D/rel/list.json $D/rel <<'PY'
import json,sys
j=json.load(open(sys.argv[1])); names=sorted({t['name'].split('/plat/')[-1] for t in j['testResults']})
open(sys.argv[2]+'/files.all','w').write('\n'.join(names)+'\n')
for i in range(0,len(names),12): open(f"{sys.argv[2]}/{i//12:02d}.files",'w').write('\n'.join(names[i:i+12])+'\n')
PY
  touch $D/rel/split.done
fi
for c in $D/rel/*.files; do n=$(basename $c .files); [ -f $D/rel/$n.rc ] && continue
  corepack pnpm exec vitest run --passWithNoTests --maxWorkers=$(b) --reporter=default --reporter=json --outputFile=$D/rel/$n.json $(cat $c) > $D/rel/$n.log 2>&1; echo $? > $D/rel/$n.rc; done
unset PLAT_FUZZ_RUNS PLAT_FUZZ_SEED
step verify corepack pnpm landed:verify -- flow-7 --item M0-a-06
step verify14 corepack pnpm landed:verify -- flow-7 --item M0-a-14
step scan corepack pnpm scan
(cd $P && sha256sum -c $D/bytes.sha256) > $D/bytes.log 2>&1; echo $? > $D/bytes.rc
touch $D/chain.done
