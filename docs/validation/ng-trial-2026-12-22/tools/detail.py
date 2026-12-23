#!/usr/bin/env python3
"""detail.py <towns dir> [prefixes,...] : section D's table, today against the cells, paired by town. Pure Python over fn-town.ts's dumps."""
import json,glob,math,os,random,sys
try: import numpy as NP
except ImportError: NP=None
D=sys.argv[1] if len(sys.argv)>1 else ''; ONLY=sys.argv[2].split(',') if len(sys.argv)>2 else None
def ln(p): return sum(math.dist((a['x'],a['y']),(b['x'],b['y'])) for a,b in zip(p,p[1:]))/100
def area(r): return abs(sum(a['x']*b['y']-b['x']*a['y'] for a,b in zip(r,r[1:]+r[:1])))/2e4
def hull(P):
    P=sorted(set(P)); 
    if len(P)<3: return P
    def h(Q):
        o=[]
        for p in Q:
            while len(o)>1 and (o[-1][0]-o[-2][0])*(p[1]-o[-2][1])-(o[-1][1]-o[-2][1])*(p[0]-o[-2][0])<=0:o.pop()
            o.append(p)
        return o[:-1]
    return h(P)+h(P[::-1])
def rect(r):
    H=hull([(p['x'],p['y']) for p in r]); best=None
    for a,b in zip(H,H[1:]+H[:1]):
        L=math.dist(a,b); ux,uy=(b[0]-a[0])/L,(b[1]-a[1])/L
        u=[x*ux+y*uy for x,y in H]; v=[y*ux-x*uy for x,y in H]; w,h=max(u)-min(u),max(v)-min(v)
        if best is None or w*h<best[0]: best=(w*h,min(w,h)/100,max(w,h)/100)
    return best[1:]
def turns(q,closed):
    n=len(q); o=[]
    for i in range(0 if closed else 1,n if closed else n-1):
        a,b,c=q[i-1],q[i],q[(i+1)%n]; u=(b['x']-a['x'],b['y']-a['y']); v=(c['x']-b['x'],c['y']-b['y'])
        if u==(0,0) or v==(0,0): continue
        o.append(abs(math.degrees(math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1]))))
    return o
def q(v,p):
    if NP is not None and len(v)>200: return float(NP.percentile(NP.concatenate(v) if isinstance(v,list) and v and hasattr(v[0],'shape') else v,100*p))
    v=sorted(v)
    if not v: return float('nan')
    i=p*(len(v)-1); k=int(i); return v[k]+(v[min(k+1,len(v)-1)]-v[k])*(i-k)
def one(f):
    j=json.load(open(f))
    if j.get('failed') or j.get('recordError') or j.get('noInfill') or not j['record']['faces']['blocks']:
        return {'bad':(j.get('failed') or j.get('recordError') or 'no S8: '+str(j['record']['bugs']))[:200]}
    r=j['record']; doc=j['doc']; rep=j['report']; ids=set(j['laneIds']); R={}
    add=lambda k,v=1:R.__setitem__(k,R.get(k,0)+v)
    B=doc['blocks']; L=[w for w in doc['ways'] if w['id'].split('#')[0] in ids]
    R['blocks']=len(B); R['blocks (2: arena faces of the districts)']=len(j['l1'])
    R['lanes']=len(j['laneIds']); R['lane m (kerb to kerb)']=sum(l['lengthCm'] for d in rep['districts'] for l in d['laneLengths'])/100
    R['lane m (2: the lines in the arena)']=sum(ln(l['line']) for l in L)
    A=[area(b['ring']) for b in B if len(b['ring'])>2]; X=[rect(b['ring']) for b in B if len(b['ring'])>2]
    R['_minor']=[x[0] for x in X]; R['_major']=[x[1] for x in X]; R['_area']=A; R['_area2']=[x['a'] for x in j['l1']]
    R['_cut']=[l['lengthCm']/100 for d in rep['districts'] for l in d['laneLengths']]
    R['block ha (kerb)']=sum(A)/1e4; R['land ha (arena faces)']=sum(x['a'] for x in j['l1'])/1e4
    for k in ('curved lanes','bent lanes','straight lanes','sharp bends'): R[k]=0
    for l in L:
        t=turns(l['line'],False); s=sum(1<=x<=15 for x in t); h=sum(x>30 for x in t); add('curved lanes' if s>=3 else 'bent lanes' if h else 'straight lanes'); add('sharp bends',h)
    R['blocks under 600 m2']=sum(a<600 for a in A); R['blocks under 400 m2']=sum(a<400 for a in A)
    for k in ('outline points, turn < 1','outline points, turn 1-15','outline points, turn > 15'): R[k]=0
    for b in B:
        for t in turns(b['ring'],True): add('outline points, turn < 1' if t<1 else 'outline points, turn 1-15' if t<=15 else 'outline points, turn > 15')
        add('interior '+str(b.get('interior'))); add('depth '+str(b.get('depthClass')))
    jn=r['junction']; R['junctions']=jn['nodes']; R['junctions of four arms']=jn['nodes4']; R['_gaps']=jn['gaps']
    R['residue m2']=sum(d['residueAreaCm2'] for d in rep['districts'])/1e4; R['built m2']=sum(d['builtAreaCm2'] for d in rep['districts'])/1e4
    R['districts over 5 % residue']=sum(d['residueSoftExceeded'] for d in rep['districts'])
    R['refused: S8 districts']=len(rep['refused'])
    for k,v in r['refusals'].items(): R['refused: '+k]=v
    R['bug entries']=len(r['bugs']); R['S8 against S9 over the bound']=r['hausdorff']['beyond']+r['hausdorff']['driftBeyond']
    R['blocks unresolved']=j['how'].count('unresolved'); R['blocks stopped by a work limit']=j['how'].count('work')
    for d in rep['districts']:
        for u in d['rungs']:
            add(f"rung {u['rung']} / {u['outcome']}")
            if u['outcome'] in('refused','none'): add(f"why {u['rung']} / {u.get('why')}")
        for k,v in d['warnings'].items(): add('warning '+k,v)
    for d in rep['districts']:
        for k,v in d['work'].items(): R['max '+k+' share of limit']=max(R.get('max '+k+' share of limit',0),v/d['limits'][k])
    R['S8 s']=j['stampsMs']['S8']/1000; R['rootS5']=r['rootS5']; R['town']=j['town']; return R
def main():
    from multiprocessing import Pool
    FS=[f for m in('today','cells') for f in sorted(glob.glob(f'{D}/{m}/*.json')) if not ONLY or any(os.path.basename(f).startswith(o) for o in ONLY)]
    with Pool(2) as po: DONE=dict(zip(FS,po.map(one,FS)))
    T={}
    for m in('today','cells'):
        for f in sorted(glob.glob(f'{D}/{m}/*.json')):
            n=os.path.basename(f)[:-5]
            if ONLY and not any(n.startswith(o) for o in ONLY): continue
            T.setdefault(n,{})[m]=DONE[f]
    P=[]
    for n,t in T.items():
        b=[(m,t[m]['bad']) for m in t if 'bad' in t[m]]
        if b: print('NOT MEASURED',n,b)
        elif len(t)==2: P.append(t)
    print(len(P),'towns:',', '.join(t['today']['town'] for t in P)); print('S5 roots equal on',sum(t['today']['rootS5']==t['cells']['rootS5'] for t in P),'of',len(P))
    random.seed(7); idx=[[random.randrange(len(P)) for _ in P] for _ in range(1000)]
    def line(name,f,pooled=False):
        x,y=f(P,'today'),f(P,'cells'); b=[]
        if x: 
            for I in (idx[:200] if pooled else idx):
                S=[P[i] for i in I]; u,v=f(S,'today'),f(S,'cells')
                if u: b.append(100*(v-u)/u)
        b.sort(); fmt=lambda z:'–' if z!=z else f'{z:.4f}' if abs(z)<1 and z else f'{z:.1f}' if z!=int(z) else str(int(z))
        print(f'| {name} | {fmt(x)} | {fmt(y)} | '+(f'{100*(y-x)/x:+.1f} % | {b[int(.025*len(b))]:+.1f} to {b[int(.975*len(b))]:+.1f} |' if x and b else '– | – |'))
    S=lambda k:lambda Q,m:sum(t[m].get(k,0) for t in Q)
    ratio=lambda a,b,c=1:lambda Q,m:c*sum(t[m].get(a,0) for t in Q)/max(1e-9,sum(t[m].get(b,0) for t in Q))
    pool=lambda k,p:lambda Q,m:q([v for t in Q for v in t[m][k]],p)
    print('| row | today | cells | difference | 95 % |\n|---|---|---|---|---|')
    hidden={'town','rootS5'}; keys=[]
    for t in P:
        for m in t:
            for k in t[m]:
                if k not in keys and not k.startswith('_') and k not in hidden and not k.startswith('max '): keys.append(k)
    first=[k for k in keys if not k.startswith(('rung','why','warning'))]
    for k in first: line(k,S(k))
    line('blocks a hectare of block land',ratio('blocks','block ha (kerb)')); line('blocks a hectare (2: arena faces with lanes)',ratio('blocks','land ha (arena faces)'))
    line('share of four-arm junctions',ratio('junctions of four arms','junctions')); line('residue share',ratio('residue m2','built m2'))

    for n,k in(('block minor extent m','_minor'),('block major extent m','_major'),('block area m2 (kerb)','_area'),('block area m2 (2: arena faces)','_area2'),('lane length m','_cut'),('junction arm gap deg','_gaps')):
        for p in(.05,.1,.5,.9,.95): 
            if (p in(.05,.95))==(k=='_gaps') or p==.5: line(f'{n} p{int(p*100)}',pool(k,p),True)
    for k in sorted(k for k in keys if k.startswith(('rung','why','warning'))): line(k,S(k))
    for m in('today','cells'): print(m,'largest share of a work limit',{k:round(max(t[m].get(k,0) for t in P),3) for t0 in P[:1] for k in t0['today'] if k.startswith('max ')})
if __name__=='__main__': main()
