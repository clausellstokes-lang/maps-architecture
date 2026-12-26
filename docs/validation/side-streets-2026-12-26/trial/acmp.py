"""acmp.py <base areas dir> <tree areas dir>: the faults of the made areas side by side; areas that differ without a sign"""
import json,sys,collections,re
A,B=sys.argv[1:3]; N=int(sys.argv[3]) if len(sys.argv)>3 else 100
K=['shared','arm','stand','to','turn','touch','stubW','stub12','tailW','tail12','open5','open10','falseX','noLine']
c={d:{w:collections.Counter() for w in('close','end')} for d in(A,B)}; tot={A:collections.Counter(),B:collections.Counter()}; seen=collections.Counter()
diff=0; quiet=[]; n=0; err=[0,0]; left=collections.defaultdict(list); inst=collections.defaultdict(list)
for i in range(N):
    a,b=(json.load(open(f'{d}/a-{i}.json')) for d in(A,B)); n+=len(a['sums'])
    err[0]+=len(a['errors']); err[1]+=len(b['errors'])
    sign=set()
    for d,x in((A,a),(B,b)):
        for k,v in x['tot'].items(): tot[d][k]+=v
        for w in('close','end'):
            for k,v in x['found'][w].items(): c[d][w][k]+=len(set(q.split(':')[0] for q in v))
    for k,v in a['found']['end'].items():
        inst[k]+=v
        if k in K and k not in('stub12','tailW','tail12','open5','open10'): sign|={q.split(':')[0] for q in v}
    for k,v in a['found']['close'].items():
        if k in('shared','arm','stand','to','touch','stubW'): sign|={q.split(':')[0] for q in v}
    for k,v in b['found']['end'].items():
        left[k]+=v
        if k.startswith('seen'): sign|=set(v)
    for m,(x,y) in enumerate(zip(a['sums'],b['sums'])):
        if x!=y:
            diff+=1
            if str(i*1000+m) not in sign: quiet.append(i*1000+m)
print(n,'areas, not laid',err,'; differ',diff,'; without a sign',len(quiet),quiet[:12]); print('areas that show it: base close, base end, tree close, tree end')
for k in K+sorted({k for d in(A,B) for k in c[d]['end'] if k not in K}): print('%-40s %7d %7d %7d %7d'%(k,c[A]['close'][k],c[A]['end'][k],c[B]['close'][k],c[B]['end'][k]))
print('totals',dict(tot[A]),dict(tot[B]))
if '-v' in sys.argv:
    for k in('to','arm','turn','touch','stubW','shared','noLine','code step E_INVARIANT'):
        for x in inst.get(k,[])[:12]: print('base',k,x[:330])
        for x in left.get(k,[])[:12]: print('tree',k,x[:330])
