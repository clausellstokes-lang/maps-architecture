"""The other form (exact offsets: in by r, out by 2r, in by r, area kept) on today's edges, beside the share form; then both on six made shapes."""
import json,sys,math,statistics as st
sys.path.insert(0,'/home/user/maps-architecture/docs/validation/wall-shape-2026-12-23')
from measure import measure
from shapely.geometry import Polygon,Point,box
from shapely.ops import unary_union
big=lambda g: max(g.geoms,key=lambda x:x.area) if hasattr(g,'geoms') else g
def rounded(p,r):
    o=big(big(p.buffer(-r)).buffer(r)); c=big(big(o.buffer(r)).buffer(-r)); lo,hi=-60,90
    for _ in range(30):
        m=(lo+hi)/2
        if big(c.buffer(m)).area<p.area: lo=m
        else: hi=m
    return Polygon(big(c.buffer(lo)).exterior)
res={}
for f in [a for a in sys.argv[1:] if not a.startswith('-o')]:
    for l in open(f):
        d=json.loads(l)
        if d['r']!=0 or 'walls' not in d: continue
        for s in d['stages']:
            if not s['walled'] or not s.get('outline'): continue
            P=Polygon([(x/100,y/100) for x,y in s['outline']]).buffer(0)
            for r in (60,100):
                try: m=measure(list(rounded(big(P),r).exterior.coords)[:-1],[])
                except Exception as e: res.setdefault((d['kind'],s['k'],r),[]).append(None); continue
                res.setdefault((d['kind'],s['k'],r),[]).append(m)
for k in sorted(res):
    a=[x for x in res[k] if x]; print('offsets',*k,'n',len(a),'lost',len(res[k])-len(a),'o60',sum(x['o60'] for x in a),'turn med',st.median(x['turn25'] for x in a),'max',max(x['turn25'] for x in a),'hull med',st.median(x['hull'] for x in a))
# made shapes on a 25 m triangular lattice, land/water given
S=25.0
pts=[(i*S+(j%2)*S/2,j*S*math.sqrt(3)/2) for j in range(-46,47) for i in range(-40,41)]
def share(chosen,land,r):
    out={}
    L=[p for p in pts if land(p)]
    for p in pts:
        n=q=0
        for z in L:
            w=r*r-(p[0]-z[0])**2-(p[1]-z[1])**2
            if w>0:
                q+=w
                if chosen(z): n+=w
        out[p]=n/q if q else 0
    return out
def region(sh,level): return unary_union([Point(p).buffer(S*0.58,quad_segs=2) for p in pts if sh[p]>level]).buffer(0)
disc=Point(0,0).buffer(400)
shapes={
 'two parts joined by a neck 60 m wide':(unary_union([Point(-350,0).buffer(250),Point(350,0).buffer(200),box(-350,-30,350,30)]),None),
 'two parts joined by a neck 150 m wide':(unary_union([Point(-350,0).buffer(250),Point(350,0).buffer(200),box(-350,-75,350,75)]),None),
 'a finger 60 m wide, 300 m long':(unary_union([disc,box(0,-30,700,30)]),None),
 'a notch 60 m wide, 300 m deep':(disc.difference(box(100,-30,500,30)),None),
 'a town on one bank, river 75 m wide':(disc.intersection(box(-2000,-2000,150,2000)),box(150,-2000,225,2000)),
 'a town on an island 500 m wide':(Point(0,0).buffer(250),Point(0,0).buffer(400).difference(Point(0,0).buffer(250))),
 'a castle 60 m wide standing 100 m out':(unary_union([disc,box(470,-30,530,30)]),None)}
ONLY=[a[2:] for a in sys.argv if a.startswith('-o')]
for name,(C,W) in shapes.items():
    if ONLY and not any(o in name for o in ONLY): continue
    land=lambda p:W is None or not W.contains(Point(p))
    ch=lambda p:land(p) and C.contains(Point(p))
    row=[name]
    for r in (100,150):
        sh=share(ch,land,r); ls=sorted((sh[p] for p in pts if land(p)),reverse=True); want=sum(ch(p) for p in pts); lev=(ls[want-1]+ls[want])/2
        sel=[p for p in pts if land(p) and sh[p]>lev]; R=region({p:(1 if p in set(sel) else 0) for p in pts},0.5)
        n=len(R.geoms) if hasattr(R,'geoms') else 1
        lost=sum(1 for p in pts if ch(p) and sh[p]<=lev); row.append(f"share {r}: level {lev:.2f}, parts {n}, reach x {max(p[0] for p in sel):.0f}, nodes changed {lost} of {want}")
    o=C.buffer(-50).buffer(50); row.append(f"offsets 50: parts after the opening {len(o.geoms) if hasattr(o,'geoms') else 1}, reach x {o.bounds[2]:.0f}")
    print(' | '.join(row))
