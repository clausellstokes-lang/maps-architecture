"""farbank.py <folder>: the pieces of a walled land that a river cuts from the plaza's: hectares, depth from the river (m), crossings"""
import json,glob,sys,math
from shapely.geometry import Polygon,Point
from shapely.ops import unary_union
R=[]; nw=0
for f in sorted(glob.glob(sys.argv[1]+'/*.jsonl')):
    L=open(f).readlines()
    if not L: continue
    d=json.loads(L[-1])
    if not d.get('water') or not d.get('walls'): continue
    W=unary_union([Polygon(w).buffer(0) for w in d['water'] if len(w)>3])
    for w in d['walls']:
        nw+=1
        if not w['water']: continue
        D=Polygon(w['ring']).buffer(0).difference(W.buffer(1)); gs=list(D.geoms) if hasattr(D,'geoms') else [D]; c=Point(d['centre'])
        own=min(gs,key=lambda g:g.distance(c)); far=[(round(g.area/1e8,2),round(max(Point(p).distance(W) for p in g.exterior.coords)/100)) for g in gs if g is not own and g.area>1e4]
        R.append((f.split('/')[-1][:-6],w['stage'],len(w['water']),round(own.area/1e8,1),sorted(far)))
print(nw,'walls,',len(R),'cross water; with a piece under 7 ha or 100 m deep:',sum(1 for r in R if any(a<7 or b<100 for a,b in r[4])))
for r in R:
    if any(a<7 or b<100 for a,b in r[4]) or r[2]>2: print(' ',r)
