# every red file of RELATED run again ALONE at one worker, the same seed and strength: in the tree, and on the base's
# sources (mirror mB) — green alone = a load flake; red in the tree and green on the base = moved by the round.
D=/home/user/maps-scratch/waves/check-M0-e-02/s6/chain
R=$D/related; Q=$D/replay; mkdir -p $Q
export PLAT_FUZZ_SEED=$(cat $R/seed)
k=0
for f in $(python3 -c "
import json;print('\n'.join(sorted({x[1] for x in json.load(open('$R/reds.json'))})))"); do
  k=$((k+1)); echo "$k $f" >> $Q/index
  for side in tree base; do
    [ -e $Q/$k-$side.rc ] && continue
    if [ $side = tree ]; then P=/home/user/maps-architecture/plat; else P=/home/user/maps-scratch/waves/check-M0-e-02/s6/mB/plat; fi
    ( cd $P && PLAT_FUZZ_RUNS=1000 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$Q/$k-$side.json $f > $Q/$k-$side.log 2>&1 ); echo $? > $Q/$k-$side.rc
  done
done
python3 - <<'PY'
import json,glob,os
Q='/home/user/maps-scratch/waves/check-M0-e-02/s6/chain/replay'
out=[]
if os.path.exists(Q+'/index'):
    for l in open(Q+'/index'):
        k,f=l.split()
        for side in ('tree','base'):
            try:
                r=json.load(open(f'{Q}/{k}-{side}.json'))
                fa=[a['fullName'] for t in r['testResults'] for a in t['assertionResults'] if a['status']=='failed']
                out.append(f"{f} alone on {side}: {r['numPassedTests']} passed, {r['numFailedTests']} failed"+''.join('\n    red: '+x for x in fa))
            except Exception as e: out.append(f'{f} alone on {side}: no report ({e})')
open(Q+'/../replay.results','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
PY
exit 0
