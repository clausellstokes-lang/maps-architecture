import json,math,sys
from shapely.geometry import Polygon,LineString
from shapely.ops import unary_union
from shapely.validation import make_valid
P=lambda r: make_valid(Polygon([(x/100,y/100) for x,y in r]))
tot=0;cov=0
for l in open(sys.argv[1]):
    d=json.loads(l); 
    if not d.get('s8'): continue
    B=unary_union([P(b['kerb']).buffer(8) for b in d['s8']['blocks'] if len(b['kerb'])>2]); w=P(d['walls'][-1]['ring']); D=unary_union([P(r) for x in d['six']['dis'] for r in x['rings'] if len(r)>2])
    o=unary_union([P(q) for q in [d['stages'][-1]['outline']]+(d['stages'][-1].get('loose') or [])]).difference(w); W={x.get('id'):[(p[0]/100,p[1]/100) for p in x['pts']] for x in d['ways']}
    for c in d['clusters']['list']:
        if c['lanes'] and c['kind'] in('gate','wedge'): ln=LineString([(p['x']/100,p['y']/100) for p in c['lanes'][0]]); L=ln.length; seg=LineString([ln.interpolate(L-c['lengthCm']/100+i*2) for i in range(int(c['lengthCm']/200)+1)])
        else:
            pts=W[c['way']]; r=LineString(pts); 
            if w.contains(__import__('shapely').geometry.Point(pts[-1])): r=LineString(pts[::-1])
            x=r.intersection(w.exterior); xs=[r.project(g) for g in getattr(x,'geoms',[x])]; s0=max(xs) if xs else 0; seg=LineString([r.interpolate(s0+c['atCm']/100+i*2) for i in range(int(c['lengthCm']/200)+1)])
        z=[]
        for s,m in ((1,c['sides']&1),(-1,c['sides']&2)):
            if not m: z.append('-'); continue
            q=seg.buffer(s*c['depthCm']/100,single_sided=True); tot+=q.area; a=q.intersection(B).area; cov+=a; z.append(f"{a/q.area:.2f}/d{q.intersection(D).area/q.area:.2f}/o{q.intersection(o).area/q.area:.2f}")
        if any(v!='-' and float(v.split('/')[0])<.8 for v in z): print(d['kind'],d['seed'],c['kind'],round(c['lengthCm']/100),round(c['depthCm']/100),'left',z[0],'right',z[1],'sides',c['sides'])
print('clusters land covered by blocks',round(cov/tot,3))
