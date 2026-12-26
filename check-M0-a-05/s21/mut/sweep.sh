#!/usr/bin/env bash
# sweep.sh <K> : every mutant of mut.py that has no .rc yet, K at a time, each in its own mirror (m1..m3) at one worker,
# against the kill set at PLAT_FUZZ_RUNS=1000, seed 20261225, project kernel. rc 0 = SURVIVED, 1 = KILLED, 124 = hung (killed).
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
export D=/home/user/maps-scratch/waves/check-M0-a-05/s21
export FILES="src/insert/insertChain.ts src/insert/snapRound.ts src/insert/stretch.ts src/tx/relevel.ts test/insert/step3-5/shapeOracle.ts"
export KILL="packages/kernel/test/insert/step3-5/ownPoint.test.ts packages/kernel/test/insert/step3-5/shapeOracle.test.ts packages/kernel/test/insert/step3-5/snapRound.test.ts packages/kernel/test/insert/step3-5/lifecycle.test.ts packages/kernel/test/insert/step3-5/ownPoint.fuzz.test.ts packages/kernel/test/insert/step3-5/insertChain.test.ts packages/kernel/test/tx/shape.test.ts"
one() {
  local id=$1 M=$D/m$(( ${SLOT:-0} + 1 ))/plat rc f
  [ -f "$D/mut/$id.rc" ] && return 0
  for f in $FILES; do cp "$D/m0/plat/packages/kernel/$f" "$M/packages/kernel/$f"; done
  if python3 "$D/mut/mut.py" "$M" "$id" > "$D/mut/$id.apply" 2>&1; then
    ( cd "$M" && PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=20261225 timeout 1200 corepack pnpm exec vitest run --project kernel --maxWorkers=1 --reporter=default --reporter=json --outputFile="$D/mut/$id.json" $KILL > "$D/mut/$id.log" 2>&1 ); rc=$?
  else rc=apply-failed; fi
  for f in $FILES; do cp "$D/m0/plat/packages/kernel/$f" "$M/packages/kernel/$f"; done
  echo "$rc" > "$D/mut/$id.rc"
}
export -f one
python3 "$D/mut/mut.py" --list | tr ' ' '\n' | grep -v '^m3[23]$' | xargs -P "${1:-2}" --process-slot-var=SLOT -I{} bash -c 'one {}'
# the table: each mutant, its verdict and the tests that failed
python3 - <<'PY' > "$D/mut/table.txt"
import json,os,subprocess
D=os.environ['D']
ids=subprocess.run(['python3',D+'/mut/mut.py','--list'],capture_output=True,text=True).stdout.split()
for i in ids:
    if i in ('m32','m33'): continue
    try: rc=open(f'{D}/mut/{i}.rc').read().strip()
    except Exception: print(i,'NOT RUN'); continue
    reds=[]
    try:
        r=json.load(open(f'{D}/mut/{i}.json'))
        for t in r['testResults']:
            fa=[a['title'][:90] for a in t['assertionResults'] if a['status']=='failed']
            if fa: reds.append(os.path.basename(t['name'])+': '+str(len(fa))+' red, first: '+fa[0])
            elif t['status']!='passed': reds.append(os.path.basename(t['name'])+': the file failed')
    except Exception as e: reds.append('no report ('+type(e).__name__+')')
    print(i, {'0':'SURVIVED','1':'KILLED','124':'HUNG (timeout; killed)'}.get(rc,'rc '+rc), '|', ' ; '.join(reds))
PY
