"""A sketch, not the build: today's walls against the same land inside a rounded line. Reads the towns drawn for the plan's review."""
import re,sys,math,json
sys.path.insert(0,'/home/user/maps-architecture/docs/validation/wall-shape-2026-12-23')
from measure import measure
from shapely.geometry import Polygon,LineString,Point,MultiPoint
from shapely.ops import unary_union
P='/home/user/maps-scratch/m1review/pic/'
def paths(svg,name):
    m=re.search(r'data-semantic="%s">(.*?)</g>\n'%re.escape(name),svg,re.S); body=m.group(1) if m else ''
    out=[]
    for d,w in re.findall(r'<path d="([^"]*)"(?: stroke-width="([\d.]+)")?',body):
        for sub in d.split('M')[1:]:
            closed=sub.endswith('Z'); pts=[tuple(float(t)/100 for t in q.split()) for q in sub.rstrip('Z').split('L')]
            out.append((pts,float(w)/100 if w else None,closed))
    return out
def largest(g): return max(g.geoms,key=lambda x:x.area) if hasattr(g,'geoms') else g
def rounded(poly,r,quad=16):
    o=largest(poly.buffer(-r,quad_segs=quad)); o=o.buffer(r,quad_segs=quad)          # tips narrower than 2r go
    c=largest(largest(o.buffer(r,quad_segs=quad)).buffer(-r,quad_segs=quad))          # notches narrower than 2r fill
    lo,hi=-60.0,90.0                                                                    # the same land inside
    for _ in range(40):
        m=(lo+hi)/2
        if largest(c.buffer(m,quad_segs=quad)).area<poly.area: lo=m
        else: hi=m
    return Polygon(largest(c.buffer((lo+hi)/2,quad_segs=quad)).exterior)
def runs(poly,gates,step):
    ring=LineString(poly.exterior.coords); L=ring.length; s=sorted(ring.project(Point(g)) for g in gates) or [0.0]
    pts=[]
    for a,b in zip(s,s[1:]+[s[0]+L]):
        n=max(1,round((b-a)/step))
        for k in range(n): pts.append(ring.interpolate((a+(b-a)*k/n)%L).coords[0])
    return [p for i,p in enumerate(pts) if p!=pts[i-1]]
def town(name):
    svg=open(P+name+'.svg',encoding='utf-8').read()
    walls=[p for p,_,_ in paths(svg,'wall.curtain')]; ways=paths(svg,'way.body')
    gates=[(float(a)/100,float(b)/100) for a,b in re.findall(r'<circle cx="([-\d.]+)" cy="([-\d.]+)"',svg)]
    wide=max(w for _,w,_ in ways if w); prim=[LineString(p) for p,w,_ in ways if w and w>wide-0.5 and len(p)>1]
    return svg,walls,prim,gates
if __name__=='__main__':
    for name in ('flat-101-city-town','river-303-city-town','river-101-city-town'):
        try: svg,walls,prim,gates=town(name)
        except FileNotFoundError as e: print(name,'missing'); continue
        for k,w in enumerate(walls):
            poly=Polygon(w)
            if not poly.is_valid: poly=largest(poly.buffer(0))
            g0=[g for g in gates if poly.exterior.distance(Point(g))<3]
            a=measure(w,g0); print(name,'wall',k+1,'today ',{q:a[q] for q in ('m','o60','o80','i60','tip','notch','turn25','turn75','hull')},'ha',round(poly.area/1e4,1),'gates',len(g0),'primaries',len(prim))
            for r in (40,60,80,100,130):
                new=rounded(poly,r)
                cross=[c for l in prim for c in (lambda i: list(i.geoms) if hasattr(i,'geoms') else ([] if i.is_empty else [i]))(l.intersection(LineString(new.exterior.coords)))]
                cr=[(c.coords[0]) for c in cross if c.geom_type=='Point']
                for step in (35,70):
                    ln=runs(new,cr,step); b=measure(ln,cr)
                    print('   r',r,'step',step,{q:b[q] for q in ('m','o60','o80','i60','tip','notch','turn25','turn75','hull')},'ha',round(Polygon(ln).area/1e4,1),'crossings',len(cr),'far',round(max(Point(p).distance(poly.exterior) for p in ln)),'land moved out/in %',round(100*poly.difference(Polygon(ln)).area/poly.area,1))
