import json,glob,os,sys
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
def load(f): return json.loads(open(f).readline())
rows=[]
for f in sorted(glob.glob('/home/user/maps-scratch/j2/ends-new/*.jsonl')):
    d=load(f); k=os.path.basename(f)[:-6]
    if len(d['walls'])<2: continue
    P=[Polygon([(x/100,y/100) for x,y in w['ring']]).buffer(0) for w in d['walls']]
    g=[[Point(p[0]/100,p[1]/100) for p in (m if not isinstance(m,dict) else m) and [ (q if isinstance(q,list) else [q['x'],q['y']]) for q in w['main']]] for m,w in ((w['main'],w) for w in d['walls'])]
    I,O=P[0],P[1]; ring=LineString(list(I.exterior.coords)); L=ring.length
    n=int(L//10); ds=[O.exterior.distance(ring.interpolate(i*10)) for i in range(n)]
    B=O.difference(I)
    res=[k,round(I.area/1e4),round(O.area/1e4),round(min(ds)),round(sum(x<70 for x in ds)/n,2),round(sum(x<150 for x in ds)/n,2),round(sum(x<200 for x in ds)/n,2)]
    for W in (150,):
        op=B.buffer(-W/2).buffer(W/2).intersection(B); cs=[c for c in (op.geoms if hasattr(op,'geoms') else [op]) if c.area>0]
        big=[c for c in cs if c.area>=7e4]; small=[c for c in cs if c.area<7e4]
        info=[(round(c.area/1e4,1),sum(1 for q in g[0] if c.distance(q)<20),sum(1 for q in g[1] if c.distance(q)<20)) for c in big]
        res+= [info,[round(c.area/1e4,1) for c in small if c.area>2e3],round((B.area-sum(c.area for c in big))/1e4,1)]
    rows.append(res)
print('town | inner ha | outer ha | nearest m | share of the inner wall nearer than 70 / 150 / 200 m | pieces >= 7 ha (ha, old gates, new gates) | smaller pieces | land given up ha')
for r in rows: print(*r,sep=' | ')
import statistics as S
print(len(rows),'towns; medians',[S.median([r[i] for r in rows]) for i in (3,4,5,6)], 'any <70:',sum(r[4]>0 for r in rows),'any <150:',sum(r[5]>0 for r in rows))
