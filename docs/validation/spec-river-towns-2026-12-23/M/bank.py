"""bank.py runs.jsonl [-v] : what moves between variant 0 and 1, folds, and wall on the far bank behind a thin strip"""
import json,sys,math,statistics as st
from collections import defaultdict
from shapely.geometry import Polygon,Point,LineString,MultiPolygon
from shapely.ops import unary_union
from shapely.validation import make_valid
P=lambda r: make_valid(Polygon([(x/100,y/100) for x,y in r])) if len(r)>2 else Polygon()
R=defaultdict(dict)
if __name__!="__main__": sys.argv=["","/dev/null"]
for l in open(sys.argv[1]): d=json.loads(l); R[(d['kind'],d['size'],d['seed'])][d['v']]=d
V=int(sys.argv[2]) if len(sys.argv)>2 and sys.argv[2].isdigit() else 1
def fold(o):
    n=len(o); c=[0]
    for i in range(n): c.append(c[-1]+math.dist(o[i],o[(i+1)%n]))
    L=c[-1]; best=1e18; at=None
    for i in range(n):
        x,y=o[i]
        for j in range(n):
            k=(j+1)%n
            if j==i or k==i: continue
            a,b=o[j],o[k]; dx,dy=b[0]-a[0],b[1]-a[1]; l=dx*dx+dy*dy; t=max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/l)) if l else 0
            d=math.hypot(a[0]+t*dx-x,a[1]+t*dy-y)
            if d>=best: continue
            arc=abs(c[j]+t*(c[j+1]-c[j])-c[i]); arc=min(arc,L-arc)
            if arc>2*d and arc>3000: best=d; at=(x/100,y/100)
    return (round(best/100,1) if best<1e18 else 9999),at
def far(o,water,core):
    """the parts of the town cut off from the plaza by the water: area, greatest depth from the water, length of the edge on them; and the edge with < 93 m of far land behind it"""
    t=P(o); w=unary_union([P(r) for r in water]); 
    if not w.intersects(t): return None
    parts=[g for g in getattr(t.difference(w.buffer(0.01)),'geoms',[t.difference(w)]) if g.geom_type=='Polygon' and g.area>50]
    c=P(core).centroid; main=min(parts,key=lambda g:g.distance(c)); ring=t.exterior; out=[]
    # a far part: another component; the main bank may itself be a small one, so take all that is not the plaza's
    for g in parts:
        if g is main: continue
        e=ring.intersection(g.buffer(.5)).length; b=[p for p in g.exterior.coords]; depth=max(w.distance(Point(p)) for p in b)
        out.append((round(g.area/1e4,2),round(depth),round(e),g))
    # wall on far land whose own depth to the water, straight in, is under 93 m
    thin=0; tot=0
    fl=unary_union([x[3] for x in out]) if out else Polygon()
    s=0
    if out:
        while s<ring.length:
            p=ring.interpolate(s); s+=10
            if fl.distance(p)<.5:
                tot+=10
                if w.distance(p)<93: thin+=10
    # each run of the edge over the far bank: its length and its greatest depth from the water
    runs=[]; n=int(ring.length//10); fl_=[None]*n
    if out:
        for i in range(n):
            p=ring.interpolate(i*10); fl_[i]=w.distance(p) if fl.distance(p)<.5 else -1
        st0=next((i for i in range(n) if fl_[i]<=0),None)
        if st0 is not None:
            cur=[]
            for q in range(st0,st0+n+1):
                x=fl_[q%n]
                if x>0: cur.append(x)
                elif cur:
                    if len(cur)>=3:
                        t0=next((i for i,x in enumerate(cur) if x>=93),len(cur)); t1=next((i for i,x in enumerate(cur[::-1]) if x>=93),len(cur)); runs.append((len(cur)*10,round(max(cur)),t0*10,t1*10))
                    cur=[]
    wet=ring.intersection(w).length
    return dict(runs=runs,parts=[x[:3] for x in out],thin=thin,tot=tot,wet=round(wet),cross=len([1 for g in getattr(ring.intersection(w),'geoms',[ring.intersection(w)]) if g.length>0]),share=thin/ring.length)
if __name__=='__main__':
    S=defaultdict(list); ref=[]; mv=[]; F0=[];F1=[]
    for k in sorted(R):
        if len(R[k])<2: continue
        a,b=R[k][0],R[k][V]; o0,o1=a['outline'],b['outline']; r0,r1=a['log'] or a['thrown'],b['log'] or b['thrown']
        if r0 or r1: ref.append((k,(r0 or ['-'])[0][:110],(r1 or ['-'])[0][:110]))
        if not o0 or not o1: continue
        f0=fold(o0); q0=far(o0,a['water'],a['core']); S[k[:2]].append((k,q0,f0)); F0.append((f0[0],k))
        if o0==o1: F1.append((f0[0],k)); continue
        f1=fold(o1); F1.append((f1[0],k)); A,B=P(o0),P(o1); q1=far(o1,a['water'],a['core']); mv.append((k,round(A.symmetric_difference(B).area/1e4,2),round(A.exterior.hausdorff_distance(B.exterior)),f0[0],f1[0],b['cured'],q0 and (q0['thin'],q0['cross']),q1 and (q1['thin'],q1['cross']),max([math.dist(p,min(b['gates'],key=lambda q:math.dist(p,q)))/100 for p in a['gates']] or [0]) if b['gates'] else None,len(a['gates']),len(b['gates'])))
    print('towns',sum(len(v) for v in S.values()),'moved',len(mv)); [print('  moved',m) for m in mv]; print('refused'); [print('  ',r) for r in ref]
    F0.sort();F1.sort(); print('narrowest folds before',F0[:12]); print('after',F1[:12])
    for s,v in S.items():
        q=[x for x in v if x[1]]; fr=[x for x in q if x[1]['parts']]; th=sorted([(x[1]['thin'],x[1]['tot'],x[0][2]) for x in fr],reverse=True)
        for x in fr: print('   far runs (length, depth, thin at its two ends)',x[0][2],x[1]['runs'],'parts ha/depth/edge',x[1]['parts'])
        print(s,'towns',len(v),'edge meets water',len(q),'with land on the far bank',len(fr),'thin edge > 100 m:',sum(x[0]>100 for x in th),'> 300:',sum(x[0]>300 for x in th),'crossings',st.median([x[1]['cross'] for x in q]) if q else 0,'worst (thin m, all far edge m, seed)',th[:6])
