"""python3 edge.py <raw folder> [<raw folder 2>] [--list]: main roads along the map's edge, two ways, with what may not be lost. One line a folder; with two, the towns that differ."""
import sys,os,glob,math,collections,concurrent.futures as cf
sys.path.insert(0,'/home/user/maps-scratch/waves/towns/towns')
import json
FOOT=60; STEP=5
def one(f):
    n=os.path.basename(f)[:-6]
    d=json.loads(open(f).readlines()[-1])
    if 'net' not in d: return n,None
    for w,x in zip(d['net'],d['netx']): w['id']=x['id']
    assert len(d['net'])==len(d['netx'])
    c=d['centre']; W=[w for w in d['net'] if w['c'] in('primary','through') and len(w['pts'])>1]
    fr=d.get('frame') or d.get('box')
    if fr is None: raise SystemExit('no frame field: '+' '.join(d))
    xs=[p[0] if isinstance(p,list) else p['x'] for p in fr] if isinstance(fr,list) and isinstance(fr[0],(list,dict)) else [fr[0],fr[2]] if isinstance(fr,list) else [fr['minX'],fr['maxX']]
    ys=[p[1] if isinstance(p,list) else p['y'] for p in fr] if isinstance(fr,list) and isinstance(fr[0],(list,dict)) else [fr[1],fr[3]] if isinstance(fr,list) else [fr['minY'],fr['maxY']]
    x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys)
    e=lambda p:min(p[0]-x0,x1-p[0],p[1]-y0,y1-p[1])/100
    long=[];beside=[];ends=[];wet=0
    for w in W:
        P=w['pts']
        for pts in(P,P[::-1]):
            if e(pts[-1])>30: continue
            s=0
            for p,q in zip(pts[::-1],pts[::-1][1:]):
                if e(q)>60: break
                s+=math.dist(p,q)/100
            if s>150: long.append((round(s),w['id'],w['s'],round((pts[-1][0]-c[0])/100),round((pts[-1][1]-c[1])/100)))
        run=0;best=0;at=None
        for p,q in zip(P,P[1:]):
            L=math.dist(p,q)/100
            if L==0: continue
            k=max(1,round(L/STEP)); ux,uy=(q[0]-p[0])/L/100,(q[1]-p[1])/L/100
            for t in range(k):
                m=(p[0]+(q[0]-p[0])*(t+.5)/k,p[1]+(q[1]-p[1])*(t+.5)/k); g=[m[0]-x0,x1-m[0],m[1]-y0,y1-m[1]]; i=g.index(min(g)); a=abs(ux) if i<2 else abs(uy)
                if min(g)/100<=60 and a<0.4: # under 23.6 degrees to that side: the least angle asked is 30
                    run+=L/k
                    if run>best: best=run; at=m
                else: run=0
        if best>=60: beside.append((round(best),w['id'],w['s'],round((at[0]-c[0])/100),round((at[1]-c[1])/100)))
        for p in(P[0],P[-1]):
            if e(p)<0.5: ends.append(w['id'])
    # ends short of the edge, 1 to 100 m, loose
    cnt=collections.Counter(tuple(p) for w in d['net'] for p in w['pts']); short=[(round(e(p),1),w['id'],w['s']) for w in W for p in(w['pts'][0],w['pts'][-1]) if 1<e(p)<=100 and cnt[tuple(p)]==1]
    gates=sum(len(w['main']) for w in d['walls']); uns=sum(len(s.get('unserved',[]))+s.get('short',0) for s in d['stages'])
    return n,dict(long=long,beside=beside,short=short,roads=[sum(w['s']==k for w in W) for k in(1,2,3,4)],ends=len(ends),gates=gates,uns=uns,m=sum(math.dist(p,q) for w in W for p,q in zip(w['pts'],w['pts'][1:]))/1e5,log=d['log'],net=json.dumps([w['pts'] for w in W]),s5=d['ms'].get('S5',0))
def load(g):
    with cf.ProcessPoolExecutor(2) as ex: return dict(ex.map(one,sorted(glob.glob(g+'/*.jsonl')),chunksize=8))
def tot(r):
    v=[x for x in r.values() if x]
    f=lambda k,s=None:(sum(any(s is None or (h[2]>1)==s for h in x[k]) for x in v),sum((s is None or (h[2]>1)==s) for x in v for h in x[k]),round(sum(h[0] for x in v for h in x[k] if s is None or (h[2]>1)==s)))
    print(f"towns {len(v)} no map {sum(x is None for x in r.values())} logs {sum(bool(x['log']) for x in v)} | 7i over 150 m (towns, runs, m): later {f('long',True)} first {f('long',False)} | beside over 60 m: later {f('beside',True)} first {f('beside',False)} | ends short: later {f('short',True)} first {f('short',False)} | roads {[sum(x['roads'][k] for x in v) for k in range(4)]} at the edge {sum(x['ends'] for x in v)} gates {sum(x['gates'] for x in v)} unserved {sum(x['uns'] for x in v)} km {sum(x['m'] for x in v):.1f} S5 s {sum(x['s5'] for x in v)/1000:.0f}")
A=[a for a in sys.argv[1:] if not a.startswith('--')]; R=[load(a) for a in A]
if len(R)==2:
    K=[k for k in R[0] if k in R[1]]; R=[{k:r[k] for k in K} for r in R]
for r in R: tot(r)
if '--list' in sys.argv:
    for n,x in R[-1].items():
        if x and (x['long'] or x['beside'] or x['short']): print(n,'long',x['long'],'beside',x['beside'],'short',x['short'])
if len(R)==2:
    mv=[n for n in R[0] if R[0][n] and R[1][n] and R[0][n]['net']!=R[1][n]['net']]; print('moved',len(mv),' '.join(mv))
    for n in R[0]:
        a,b=R[0][n],R[1][n]
        if (a is None)!=(b is None): print('MAP',n,a is None,b is None); continue
        if a and any(a[k]!=b[k] for k in('roads','gates','uns','log','ends')): print('DIFF',n,*[(k,a[k],b[k]) for k in('roads','gates','uns','log','ends') if a[k]!=b[k]])
