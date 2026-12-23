#!/usr/bin/env python3
# cmp_gaps.py: Q281's places (clusters farther than 5 m between the fast ring and the kernel's buffer) before and after
import json
D='/home/user/maps-scratch/waves/check-M0-e-02/s6/out/q281'
def load(p): return {json.loads(l)['id']:json.loads(l) for l in open(p) if l.strip()}
B=load(D+'/gaps-B.jsonl'); T=load(D+'/gaps-T.jsonl')
nb=nt=0; left=[]
for i in B:
    b,t=B[i],T.get(i,{})
    pb=b.get('places'); pt=t.get('places')
    nb+=len(pb or []); nt+=len(pt or [])
    if pb is None or pt is None: print('  no fast ring / threw:',i,'B',b.get('fast') or b.get('threw'),'| T',t.get('fast') or t.get('threw'))
    for p in pt or []: left.append((p[3],i,p[0]))
print(f'rivers {len(B)} / {len(T)}; places over 5 m: {nb} -> {nt}; the worst before {max((p[3] for b in B.values() for p in b.get("places") or []),default=None)} m; left after:')
for d,i,f in sorted(left,reverse=True): print('   ',d,'m',i,f)
print('judge rings != 1 (B):',[(i,b.get('judgeRings'),b.get('judgeOuter')) for i,b in B.items() if b.get('judgeRings',1)!=1])
