# The 79 chains AS GIVEN (before step 1, before the grid), by exact predicates (Fractions): does the chain touch or cross itself?
import json,sys
from fractions import Fraction as Q
o=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
on=lambda a,b,p:o(a,b,p)==0 and min(a[0],b[0])<=p[0]<=max(a[0],b[0]) and min(a[1],b[1])<=p[1]<=max(a[1],b[1])
sg=lambda v:(v>0)-(v<0)
def meet(a,b,c,d):
    if sg(o(a,b,c))*sg(o(a,b,d))<0 and sg(o(c,d,a))*sg(o(c,d,b))<0: return 'crosses'
    return 'touches' if on(a,b,c) or on(a,b,d) or on(c,d,a) or on(c,d,b) else None
kind={l.split('\t')[0]:l.rstrip('\n').split('\t')[1] for l in open(sys.argv[2])}
from collections import Counter
n=Counter()
for l in open(sys.argv[1]):
    r=json.loads(l);P=[]
    for x,y in r['given']:
        p=(Q(x),Q(y))
        if not P or P[-1]!=p: P.append(p)
    if r['closed'] and len(P)>1 and P[0]==P[-1]: P.pop()
    m=len(P); S=[(P[i],P[(i+1)%m]) for i in range(m if r['closed'] and m>2 else m-1)]; k=len(S); best=None
    for i in range(k):
        for j in range(i+1,k):
            a,b=S[i];c,d=S[j]; adj=[]
            if j==i+1: adj.append((a,b,d))
            if r['closed'] and i==0 and j==k-1 and k>2: adj.append((b,a,c))
            if adj: # neighbours share one point; more than that is a fold back over itself
                w='folds back' if any(o(f,s,t)==0 and (f[0]-s[0])*(t[0]-s[0])+(f[1]-s[1])*(t[1]-s[1])>0 for f,s,t in adj) else None
            else: w=meet(a,b,c,d)
            if w and (best is None or w=='crosses'): best=(w,i,j)
            if best and best[0]=='crosses': break
        if best and best[0]=='crosses': break
    v=kind[r['key']]; g='32 must meet' if v.startswith('its own') else 'lawful, certified' if 'certificate' in v else '45 refused alone'
    s=best[0] if best else 'SIMPLE AS GIVEN'; n[(g,s)]+=1
    print(r['key'],r['cls'],'ring' if r['closed'] else 'open',len(r['given']),g,s,'' if not best else f'segments {best[1]} and {best[2]}',sep='\t')
print(*[f'{a}: {b} {c}' for (a,b),c in sorted(n.items())],sep='\n',file=sys.stderr)
