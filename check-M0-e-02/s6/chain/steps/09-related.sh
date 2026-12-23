# RELATED at PLAT_FUZZ_RUNS=1000 over the three sources the round changed, in the tree: the file list collected once, split
# by 12, each chunk its log, JSON report and exit code (re-entrant), one recorded seed, the budget's workers per chunk.
D=/home/user/maps-scratch/waves/check-M0-e-02/s6/chain
R=$D/related; mkdir -p $R
cd /home/user/maps-architecture/plat
export PLAT_FUZZ_SEED=1223202602
echo $PLAT_FUZZ_SEED > $R/seed
if [ ! -s $R/files ]; then
  PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest related --run --maxWorkers=$(python3 /home/user/maps-architecture/tools/test_budget.py) --reporter=json --outputFile=$R/list.json -t '^__no_such_test__$' packages/site/src/hydro/strategy.ts packages/site/src/hydro/params.ts packages/site/src/hydro/index.ts > $R/list.log 2>&1; echo $? > $R/list.rc
  python3 - <<'PY'
import json
R='/home/user/maps-scratch/waves/check-M0-e-02/s6/chain/related'
r=json.load(open(R+'/list.json'))
fs=sorted({t['name'].split('/plat/',1)[1] for t in r['testResults']}, key=lambda p:(not p.startswith('packages/site/'), p))
open(R+'/files','w').write('\n'.join(fs)+'\n')
for i in range(0,len(fs),12): open(R+'/chunk-%03d.files'%(i//12),'w').write('\n'.join(fs[i:i+12])+'\n')
print(len(fs),'files')
PY
fi
bad=0
for c in $(ls $R/chunk-*.files | sort); do
  n=$(basename $c .files)
  if [ ! -e $R/$n.rc ]; then
    W=$(python3 /home/user/maps-architecture/tools/test_budget.py)
    echo "$n workers $W $(date '+%H:%M')"
    PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --passWithNoTests --maxWorkers=$W --reporter=default --reporter=json --outputFile=$R/$n.json $(cat $c) > $R/$n.log 2>&1; echo $? > $R/$n.rc
  fi
  [ "$(cat $R/$n.rc)" = 0 ] || bad=1
done
python3 $D/fold.py
exit $bad
