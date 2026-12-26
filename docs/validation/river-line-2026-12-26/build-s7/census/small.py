import json, math, bisect
from collections import Counter
R={t:{(r:=json.loads(l))['id']:r for l in open(f'small-{t}-0.jsonl')} for t in 'BT'}
B,T=R['B'],R['T']; print(len(B),len(T))
def grow(c,w):
    A=[0.0]
    for p,q in zip(c,c[1:]): A.append(A[-1]+math.dist(p,q))
    g=0
    for v in range(len(w)):
        s=A[v]+6000; j=bisect.bisect_right(A,s)-1
        a=w[j] if j+1>=len(A) else w[j]+(w[j+1]-w[j])*(s-A[j])/((A[j+1]-A[j]) or 1)
        if max(abs(c[v][0]),abs(c[v][1]))<=50000: g=max(g,a/w[v])
    return g
for t,X in R.items():
    d=Counter(q['reason'] for r in X.values() for q in r.get('dropped') or [])
    print(t,'refused',Counter(tuple(r['refused'][:2]) for r in X.values() if r.get('refused')),'thrown',sum('thrown' in r for r in X.values()),'dropped',dict(d),'retried',sum(bool(r.get('retried')) for r in X.values()),'undef',sum(r.get('undef',0) for r in X.values()),'warn',sum(r.get('warn',0) for r in X.values()),'unfit',Counter((o['kind']) for r in X.values() for o in r.get('rivers',[]) if not o['fits']),'cut>400',sum(o['maxCarveCm']>400 for r in X.values() for o in r.get('rivers',[])),
     'falls',sum(1 for r in X.values() for w in r.get('widths',[]) if any(b<a for a,b in zip(w,w[1:]))),'grow>1.6 (no mouth)',sum(1 for r in X.values() if ' none ' in r['id'] for c,w in zip(r.get('course',[]),r.get('widths',[])) if grow(c,w)>1.6))
mv=[i for i in B if B[i].get('dB')!=T[i].get('dB')]
print('runs that move',len(mv),'rivers',sum(B[i]['each'][0]!=T[i]['each'][0] for i in mv),'tributaries',sum(a!=b for i in mv for a,b in zip(B[i]['each'][1:],T[i]['each'][1:])),'tributary alone',sum(1 for i in mv if B[i]['each'][0]==T[i]['each'][0]))
key=lambda r:sorted((q['id'],q['reason']) for q in r.get('dropped') or [])
for i in B:
    if key(B[i])!=key(T[i]): print('dropped differs',i,key(B[i]),key(T[i]),[ (o['attempt'],o['fits'],o['outfall']) for o in B[i]['rivers']],[ (o['attempt'],o['fits'],o['outfall']) for o in T[i]['rivers']], [f['why'][:90] for f in T[i]['fallbacks']])
o=lambda r:[(x['fits'],x['reachesCore'],x['outfall']) for x in r['rivers']]
print('fit/core/outfall differ',[(i,o(B[i]),o(T[i])) for i in B if 'rivers' in B[i] and o(B[i])!=o(T[i])][:40])
print('attempt differs',sum([x['attempt'] for x in B[i]['rivers']]!=[x['attempt'] for x in T[i]['rivers']] for i in B))
