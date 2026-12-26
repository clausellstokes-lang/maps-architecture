"""sum.py <towns dir> [-v]: the faults of the town census, by family"""
import json,os,sys,collections
D=sys.argv[1]; v='-v' in sys.argv
K=['shared','arm','stand','to','turn','touch','stubW','stub12','tailW','tail12','open5','open10','falseX','noLine']
N=['beside5','beside10','dead','streets','T','km']
fam=collections.OrderedDict(); out=[]
for f in sorted(os.listdir(D),key=lambda f:(f.split('-')[0],int(f.split('-')[1].split('.')[0])) if f.endswith('.json') else ('',0)):
    if not f.endswith('.json'): continue
    d=json.load(open(D+'/'+f)); q=f.split('-')[0]; t=fam.setdefault(q,collections.Counter()); t['towns']+=1
    if 'error' in d: t['error']+=1; out.append((f[:-5],'error',d['error'])); continue
    F=d['faults']
    for k in K:
        t[k]+=len(F[k]); t[k+'~']+=1 if F[k] else 0
        if k not in('open5','open10','tail12','tailW','stub12') : out+=[(f[:-5],k,x) for x in F[k]]
    for k in N: t[k]+=F[k]
    R=d['refused']
    for g in ('step','prune','rungs','intermediates'):
        for c,n in R[g].items(): t['r:'+g+' '+c]+=n
    for c in R['batch']: t['r:batch '+c]+=1
    out+=[(f[:-5],'reject',x) for x in d['rejects']]
names=list(fam); keys=['towns','error']+K+N+sorted({k for t in fam.values() for k in t if k.startswith('r:')})
print('%-34s'%'', *['%12s'%n for n in names],'%12s'%'all')
for k in keys:
    r=[(t[k],t.get(k+'~')) for t in fam.values()]; tot=(sum(a for a,_ in r),sum(b or 0 for _,b in r))
    s=lambda a,b:'%12s'%(('%d (%d)'%(a,b)) if k in K else ('%.0f'%a))
    print('%-34s'%k,*[s(a,b) for a,b in r],s(*tot))
if v:
    for o in out: print(*o)
