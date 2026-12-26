# offroad.py : setback vertices away from every road's edge (more than 7.5 m from a centre line) and not a line's end: how far from their stated width (the side by the nearer width), today and exact, one corridor a road
import json,os,sys
import numpy as np
F='/home/user/maps-scratch/fa/dump/'
def D(P,l,closed):
    r=np.array([(q['x'],q['y']) for q in l],float); s=np.roll(r,-1,0) if closed else None
    a=r if closed else r[:-1]; d=(s-r) if closed else r[1:]-r[:-1]; L=(d*d).sum(1); L[L==0]=1; m=np.full(len(P),1e18)
    for i in range(len(a)):
        v=P-a[i]; t=np.clip(v@d[i]/L[i],0,1); w=v-t[:,None]*d[i]; m=np.minimum(m,(w*w).sum(1))
    return np.sqrt(m)
for s in 'hills','mixed','flat':
    for v in '0','lc':
        o=[]; n=0
        for f in os.listdir(F+f'one-{s}-{v}'):
            a=json.load(open(F+f'one-{s}-{v}/'+f))
            for e in a['encs']:
                P=np.array([(q['x'],q['y']) for l in e['setback'] for q in l[1:-1]],float)
                if len(P)==0: continue
                R=np.full(len(P),1e18)
                for y in a['ways']:
                    for l in y['lines']:
                        if len(l)>1: R=np.minimum(R,D(P,l,False))
                W=D(P,e['wall'][0],False); W=W[R>750]; n+=len(W); k=np.where(abs(W-800)<abs(W-1500),W-800,W-1500); o.append(k)
        k=np.concatenate(o); print(s,'today' if v=='0' else 'exact',len(k),'points | within 3 cm %.2f %%, 36 cm %.2f %%'%(100*(abs(k)<=3).mean(),100*(abs(k)<=36).mean()),'| p1 %.1f p99 %.1f'%(np.percentile(k,1),np.percentile(k,99)))
