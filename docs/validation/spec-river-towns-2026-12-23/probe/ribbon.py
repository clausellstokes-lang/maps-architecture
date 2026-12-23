"""the land of the last stage outside the last wall: how long along the gate roads, how wide, how near them; blocks of it"""
import json,sys,math,statistics as st
import numpy as np
from shapely.geometry import Polygon,LineString,Point,MultiPolygon
from shapely.ops import unary_union
def P(r): 
    p=Polygon([(x/100,y/100) for x,y in r]); return p if p.is_valid else p.buffer(0)
G={}
for f in sys.argv[1:]:
    for l in open(f):
        d=json.loads(l)
        if not d.get('walls') or not d['stages'] or not d['stages'][-1].get('outline'): continue
        s=d['stages'][-1]
        if s['walled']: continue
        W=P(d['walls'][-1]['ring']); L=P(s['outline']).difference(W); wat=unary_union([P(w) for w in d['water']]) if d['water'] else None
        if wat is not None: L=L.difference(wat)
        roads=[LineString([(x/100,y/100) for x,y in w['pts']]) for w in d['ways'] if len(w['pts'])>1 and (w['stage'] or 1)<s['k']]; R=unary_union(roads).difference(W)
        near=unary_union(roads).buffer(100)
        g=G.setdefault((d['kind'],'ribbon' if 'RIBBON' in d['tag'] else 'collar',d['tag'].split(',')[0]),dict(t=0,land=[],near=[],len=[],w50=[],w150=[],n=[],roads=[],short=[],built=[],grown=[],parts=[],bn=[],ba=[],bw=[]))
        g['t']+=1; g['land'].append(L.area/1e4); g['near'].append(L.intersection(near).area/max(L.area,1)); g['parts'].append(len([q for q in (L.geoms if hasattr(L,'geoms') else [L]) if q.area>2500]))
        gates=[Point(x/100,y/100) for x,y in d['walls'][-1]['main']]
        for q in gates:
            c=q.buffer(3)
            for r in (R.geoms if hasattr(R,'geoms') else [R]):
                if r.distance(q)<3 and r.length>100:
                    if Point(r.coords[-1]).distance(q)<Point(r.coords[0]).distance(q): r=LineString(list(r.coords)[::-1])
                    n=0
                    while n<r.length and (L.contains(r.interpolate(n)) or n<30): n+=5
                    g['len'].append(n)
                    for D,k in((50,'w50'),(150,'w150')):
                        if n>D:
                            a,b=r.interpolate(D-8),r.interpolate(D+8); u=(b.x-a.x,b.y-a.y); m=(u[0]**2+u[1]**2)**.5; c0=r.interpolate(D); cut=LineString([(c0.x-u[1]/m*600,c0.y+u[0]/m*600),(c0.x+u[1]/m*600,c0.y-u[0]/m*600)]).intersection(L)
                            for seg in (cut.geoms if hasattr(cut,'geoms') else [cut]):
                                if seg.distance(c0)<1: g[k].append(seg.length)
                    break
        g['roads'].append(len(s['roads'])); g['short'].append(s['short']); q=d['cap'][-1] if d.get('cap') else None
        if q: g['built'].append(q['built']/1e8)
        g['grown'].append(d.get('grown',0))
        if d.get('full'):
            ds=[x for x in d['full']['dis'] if x['stage']==s['k']]; B=[P(r) for x in ds for r in x['rings'] if len(r)>3]; B=[p for p in B if p.area>1]
            print(d['kind'],d['seed'],g and ('ribbon' if 'RIBBON' in d['tag'] else 'collar'),'last-stage districts (kind, ha, blocks)',[(x['kind'],round(sum(P(r).area for r in x['rings'])/1e4,1),len(x['rings'])) for x in ds])
            if B:
                rl=unary_union(roads); A=[p.area for p in B]; w=[]
                for p in B:
                    c=list(p.minimum_rotated_rectangle.exterior.coords); w.append(min(math.dist(c[0],c[1]),math.dist(c[1],c[2])))
                pc=lambda v:'/'.join(str(round(x)) for x in np.percentile(v,[10,50,90]))
                print('   blocks',len(B),'| area m2 p10/50/90',pc(A),'| short side m',pc(w),'| touching a gate road',sum(p.distance(rl)<8 for p in B),'| share of their land within 100 m of one',round(sum(p.intersection(near).area for p in B)/sum(A),2))
m=lambda x:(round(st.median(x),2),round(min(x),2),round(max(x),2)) if x else None
for k,g in sorted(G.items()): print(*k,'| towns',g['t'],'| land ha',m(g['land']),'in parts',m(g['parts']),'| within 100 m of a gate road',m(g['near']),'| out along the road m',m(g['len']),'| wide at 50 m',m(g['w50']),'at 150 m',m(g['w150']),'| new roads',m(g['roads']),'short',sum(g['short']),'| built ha',m(g['built']),'side streets',m(g['grown']))
