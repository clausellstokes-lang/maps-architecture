#!/bin/bash
# the RELATED file list of the round's sources, split by 12
D=/home/user/maps-scratch/waves/build-M0-a-06-fix-s15; cd /home/user/maps-architecture/plat
[ -s $D/rel/files ] && exit 0
K=packages/kernel/src
PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest related --run --maxWorkers=2 -t '^__no_such_test__$' --reporter=json --outputFile=$D/rel/list.json $K/tx/seats.ts $K/tx/tx.ts $K/tx/relevel.ts $K/tx/types.ts $K/tx/state.ts $K/warp/warp.ts $K/invariants/batch.ts > $D/rel/list.log 2>&1
python3 - <<'P'
import json
D='/home/user/maps-scratch/waves/build-M0-a-06-fix-s15/rel'
r=json.load(open(D+'/list.json')); f=sorted({t['name'].split('/plat/',1)[1] for t in r['testResults']})
open(D+'/files','w').write('\n'.join(f)+'\n')
for i in range(0,len(f),12): open(f'{D}/part-{i//12:03d}','w').write('\n'.join(f[i:i+12])+'\n')
print(len(f))
P
