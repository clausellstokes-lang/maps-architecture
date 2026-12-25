echo $$ > /home/user/maps-scratch/waves/M0-c-03-s6/D/chain.pid
S=/home/user/maps-scratch/waves/M0-c-03-s6; D=$S/D; R=$S/related; P=/home/user/maps-architecture/plat; B=packages/layout/src/backbone
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd $P
if [ ! -s $R/files ]; then
  corepack pnpm exec vitest related --run --maxWorkers=1 --passWithNoTests -t '^__no_such_test__$' --reporter=json --outputFile=$R/list.json $B/graph.ts $B/commit.ts $B/stage.ts $B/types.ts > $R/list.log 2>&1
  python3 -c "
import json
r=json.load(open('$R/list.json')); f=sorted({t['name'].split('/plat/')[-1] for t in r['testResults']}); open('$R/files','w').write('\n'.join(f)+'\n')"
fi
cat $R/files | awk -v r=$R '{f=sprintf("%s/chunk-%03d.files",r,int((NR-1)/12)); print > f}'
until [ -e $S/mut/chain.done ]; do sleep 5; done
W() { python3 /home/user/maps-architecture/tools/test_budget.py; }
w=$(W); [ -f $D/near.rc ] || { env -u PLAT_FUZZ_RUNS PLAT_FUZZ_SEED=20261223 bash /home/user/maps-architecture/tools/session/near.sh $P $S/near $w packages/layout/test/backbone packages/layout/test/enceinte/bend.test.ts > $D/near.log 2>&1; echo $? > $D/near.rc; }
one() { c=$1; [ -f $c.rc ] && return 0; PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261223 corepack pnpm exec vitest run --passWithNoTests --maxWorkers=1 --reporter=default --reporter=json --outputFile=$c.json $(cat $c.files) > $c.log 2>&1; echo $? > $c.rc; }
export -f one
w=3; ls $R/chunk-*.files | sed 's/.files$//' | xargs -P $w -I{} bash -c 'one {}'
if [ ! -f $D/scan-tests.rc ]; then PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261223 corepack pnpm exec vitest run --maxWorkers=$(W) --reporter=default --reporter=json --outputFile=$D/scan-tests.json $(grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' packages/layout/test) > $D/scan-tests.log 2>&1; echo $? > $D/scan-tests.rc; fi
touch $D/chain.done
