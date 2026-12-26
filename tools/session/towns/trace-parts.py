import sys,json,math,collections
sys.path.insert(0,'/home/user/maps-architecture/tools/session/towns')
import geom,measures as M
from shapely.geometry import Point,LineString
D='/home/user/maps-scratch/trace9g/'
for n in ['river-62','relief-60c-1','river-8','relief-60-38','river-23','river-31','relief-60c-15','relief-60c-38']:
    r=geom.read(f'/home/user/maps-scratch/rawB/{n}.jsonl'); r=r[0] if isinstance(r,(list,tuple)) else r
    t=r if isinstance(r,geom.Town) else geom.Town(r,n)
    tr=json.load(open(D+n+'.trace.json')); cx,cy=t.d['centre']; 
    f=lambda x,y:((x-cx)/100,(y-cy)/100)
    wall=M.walled(t)[-1].area
    net=M.joined(t.links,[p for w in t.mains for p in w.pts]); from shapely.ops import unary_union
    ls=unary_union([w.line for w in t.ways if w.pts[0] in net])
    for p in M.areas(t.town.difference(wall).buffer(0.05)):
        if not(p.buffer(-0.5).area>4000 and p.distance(ls)>10): continue
        m=M.mid(p)
        out=[w for w in t.mains if w.line.difference(wall).length>1]
        dm=min((p.distance(w.line.difference(wall)),w.id,w.stage) for w in out)
        gate=min(p.distance(Point(*f(*q))) for w in t.d['walls'][-1:] for g in w['main'] for q in [g if not isinstance(g[0],list) else g[0]])
        seeds=[s for s in tr['seeds'] if s[0]==3 and p.distance(Point(*f(s[1],s[2])))<60]
        st=[]
        for s in tr['steps']:
            a=f(s[1],s[2]); b=(a[0]+math.cos(s[3])*s[4]/100,a[1]+math.sin(s[3])*s[4]/100); 
            if LineString([a,b]).intersects(p): st.append((s[0],s[7]))
        reg=[x for x in t.d['regimes']] if t.d.get('regimes') else None
        print(n,[round(v) for v in m],f'{p.area/1e4:.2f} ha | water {p.distance(t.water):.0f} m | wall {p.distance(wall):.0f} | gate {gate:.0f} m | nearest main outside {dm[0]:.0f} m {dm[1]} st{dm[2]} | seeds<60m {len(seeds)} | steps in part {dict(collections.Counter(st))}')
