import sys,glob,os
sys.path.insert(0,'/home/user/maps-architecture/tools/session/towns')
from geom import Town,read
import measures as M
from shapely.geometry import Point,Polygon
from shapely.ops import unary_union
tot={}
for f in sorted(glob.glob(sys.argv[1]+'/*.jsonl')):
    n=os.path.basename(f)[:-6]; t=Town(read(f),n)
    try: hs=M.thin(t)
    except Exception as e: continue
    if not hs: continue
    s=[x for x in t.d['stages'] if x.get('outline')][-1]; o=Polygon([t.m(p) for p in s['outline']]).buffer(0); own=unary_union(t.loose) if t.loose else Polygon(); w=t.walls[-1].area
    for h in hs:
        p=Point(h[1:3]); area=M.outside_land(t)
        inside=o.buffer(1).contains(p); k='group' if own.distance(p)<8 else ('edge of S5a' if inside else 'grown after S5a')
        # is there broad land beyond? ends of the thin run
        piece=min(M.areas(area.difference(area.buffer(-10).buffer(10.5))),key=lambda q:q.distance(p)); broad=area.buffer(-10).buffer(10.5); touch=sum(1 for q in M.areas(broad) if q.distance(piece)<2)
        k+=f', wall {w.distance(p):.0f} m' if w.distance(p)<30 else ''
        tot[k.split(',')[0]]=tot.get(k.split(',')[0],0)+h[0]
        if len(sys.argv)>2: print(n,h[1:3],h[3],k,'joins',touch)
print(sys.argv[1],{k:round(v) for k,v in tot.items()},round(sum(tot.values())))
