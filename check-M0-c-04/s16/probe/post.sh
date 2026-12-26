# post.sh: what the chain's stores say, written out for the seat that reads them (nothing is run here but readers)
D=/home/user/maps-scratch/waves/check-M0-c-04/s16
V=/home/user/maps-architecture/docs/validation/walls-at-rivers-2026-12-25
python3 "$D/probe/analysis.py" > "$D/analysis.txt" 2>&1
python3 "$V/reds.py" "$D/near10" "$V/reds-after-s16.txt" "check/M0-c-04-close-s16: six folders at ten draws, seed $(cat "$D/near10/seed"), against reds-after-s16.txt" > "$D/near10-vs-s16.txt" 2>&1
python3 "$V/reds.py" "$D/near" "$V/reds-after-s16.txt" "check/M0-c-04-close-s16: NEAR at full strength, seed $(cat "$D/near/seed"), against reds-after-s16.txt (a list made at ten draws)" > "$D/near-vs-s16.txt" 2>&1
python3 - > "$D/mut/summary.txt" 2>&1 <<'PY'
import sys, os
D='/home/user/maps-scratch/waves/check-M0-c-04/s16'
sys.path.insert(0, D+'/mut'); import mutants as mm
k=l=b=0
for i,(f,pairs,t1,what) in mm.M.items():
    rc=open(f'{D}/mut/{i}.rc').read().strip() if os.path.exists(f'{D}/mut/{i}.rc') else 'none'
    v=''
    for t in ('t1','t2'):
        p=f'{D}/mut/{i}.{t}.verdict'
        if os.path.exists(p):
            x=open(p).read().strip().split('\n')
            if x and x[0]: v=f'{t}: '+x[0][:260]
    k+=rc=='1'; l+=rc=='0'; b+=rc not in('0','1')
    print(f"{i} | {f.split('/')[-1]} | {what} | {'KILLED' if rc=='1' else 'LIVES' if rc=='0' else 'BROKEN rc '+rc} | restored {os.path.exists(f'{D}/mut/{i}.restored')} | {v}")
print(f'{len(mm.M)} mutants: {k} killed, {l} live, {b} broken or not run')
PY
python3 - > "$D/s8.txt" 2>&1 <<'PY'
import json, glob
D='/home/user/maps-scratch/waves/check-M0-c-04/s16'
def load(s):
    r={}
    for p in sorted(glob.glob(f'{D}/c/{s}/r-*.jsonl')):
        for l in open(p):
            x=json.loads(l); r[json.dumps(x['o'],sort_keys=True)]=x
    return r
T=load('T8'); B=load('B8')
for k in T:
    t=T[k]; b=B.get(k,{})
    print(k, '| tree bugs', t.get('bugs'), t.get('threw','')[:300], '| shared', t.get('shared'), '| base bugs', b.get('bugs'), b.get('threw','')[:200], '| ms', t.get('ms'), b.get('ms'))
    kt=dict(map(tuple,t.get('keys',[]))); kb=dict(map(tuple,b.get('keys',[])))
    print('    counts tree/base:', {x:(kt.get(x),kb.get(x)) for x in ('blocks','districts','quarters','lanes','ways','gates','enceintes','junctions')})
PY
python3 - > "$D/bars.txt" 2>&1 <<'PY'
import json, glob, re, collections
D='/home/user/maps-scratch/waves/check-M0-c-04/s16'
def kind(s): return re.sub(r'-?\d+(\.\d+)?', '#', s.split(': ', 1)[1] if ': ' in s else s)[:150]
S={}
for side in ('base','tree'):
    recs={}
    for p in glob.glob(f'{D}/bars/{side}-*.jsonl'):
        for l in open(p):
            r=json.loads(l); recs[r['seed']]=r
    S[side]=recs
    c=collections.Counter(kind(b) for r in recs.values() for b in r.get('bad',[]))
    print(f"== {side}: {len(recs)} seeds, {sum(c.values())} violations, {sum(1 for r in recs.values() if r.get('bad'))} seeds with one, threw {[r['seed'] for r in recs.values() if 'threw' in r]}, shares a line {sorted(r['seed'] for r in recs.values() if any(s.get('shared') and s['shared'][0] for s in r.get('stages',[])))}")
    for k,v in sorted(c.items(), key=lambda x:-x[1]): print(f'   {v:5d}  {k}')
kb=set(kind(b) for r in S['base'].values() for b in r.get('bad',[])); kt=set(kind(b) for r in S['tree'].values() for b in r.get('bad',[]))
print('KINDS ON THE TREE THAT THE BASE HAS NOT:', sorted(kt-kb))
print('KINDS GONE:', sorted(kb-kt))
for seed in sorted(S['tree']):
    t=S['tree'][seed]; b=S['base'].get(seed,{})
    new=[x for x in t.get('bad',[]) if kind(x) in kt-kb]
    if new or 'threw' in t: print('  seed', seed, new[:6], t.get('threw',''), '| base threw' if 'threw' in b else '')
PY
for m in mA mB; do for f in growth/shared.ts growth/mainRoads.ts growth/boundary.ts enceinte/trace.ts; do cmp -s "$D/mirror/packages/layout/src/$f" "$D/$m/packages/layout/src/$f" || echo "NOT RESTORED: $m $f"; done; done > "$D/mut/restored.txt"
for f in growth/shared.ts growth/mainRoads.ts growth/boundary.ts enceinte/trace.ts; do cmp -s "$D/mirror/packages/layout/src/$f" "/home/user/maps-architecture/plat/packages/layout/src/$f" || echo "THE TREE DIFFERS FROM THE MIRROR: $f"; done >> "$D/mut/restored.txt"
echo done
