#!/bin/bash
# RELATED@1000 in chunks of 12 over the four changed insert/ sources, one recorded seed; re-entrant (a chunk with its .rc is not re-run).
R=/home/user/maps-scratch/waves/check-M0-a-05/s18/D/related
SEED=1223181
SRC="packages/kernel/src/insert/insertChain.ts packages/kernel/src/insert/rewalk.ts packages/kernel/src/insert/snapRound.ts packages/kernel/src/insert/stretch.ts"
if [ ! -s $R/list.txt ]; then
  PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=$SEED corepack pnpm exec vitest related --run --reporter=json --outputFile=$R/list.json -t '^__no_such_test__$' $SRC > $R/list.log 2>&1; echo $? > $R/list.rc
  python3 - <<'P'
import json
R='/home/user/maps-scratch/waves/check-M0-a-05/s18/D/related'
d=json.load(open(R+'/list.json'))
names=sorted(set(t['name'] for t in d['testResults']))
open(R+'/list.txt','w').write('\n'.join(names)+'\n')
for i in range(0,len(names),12):
    open(R+'/chunk-%02d.txt'%(i//12),'w').write('\n'.join(names[i:i+12])+'\n')
print(len(names),'files')
P
fi
worst=0
for c in $R/chunk-*.txt; do
  n=$(basename $c .txt)
  if [ ! -f $R/$n.rc ]; then
    Wk=$(python3 /home/user/maps-architecture/tools/test_budget.py)
    PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=$SEED corepack pnpm exec vitest run --passWithNoTests --maxWorkers=$Wk --reporter=default --reporter=json --outputFile.json=$R/$n.json $(cat $c | tr '\n' ' ') > $R/$n.log 2>&1; echo $? > $R/$n.rc
  fi
  r=$(cat $R/$n.rc); [ "$r" != 0 ] && worst=1
done
echo "related: seed $SEED, chunks $(ls $R/chunk-*.rc | wc -l), worst $worst"
exit $worst
