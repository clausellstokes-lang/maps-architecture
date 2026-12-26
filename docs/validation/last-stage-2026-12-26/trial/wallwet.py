"""python3 wallwet.py <raw>: how deep a later wall's own line lies in water, more than 30 m from its water gates"""
import json,glob,sys,os
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
out=[];n=0
for f in sorted(glob.glob(sys.argv[1]+'/*.jsonl')):
    d=json.loads(open(f).readlines()[-1])
    if not d.get('water') or not d.get('walls'): continue
    W=unary_union([Polygon(r).buffer(0) for r in d['water'] if len(r)>2])
    for w in d['walls']:
        if w['stage']<2: continue
        n+=1; L=LineString(w['ring']+[w['ring'][0]]).intersection(W)
        for g in w['water']:
            if len(g)>1: L=L.difference(LineString(g).buffer(3000))
        for g in getattr(L,'geoms',[L]):
            if g.length>50: out.append((os.path.basename(f)[:-6],round(g.length/100,1),round(max(Point(p).distance(W.boundary) for p in g.segmentize(200).coords)/100,2)))
print('later walls',n,'in water off a water gate',out)
