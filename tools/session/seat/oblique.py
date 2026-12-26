"""python3 oblique.py <jsonl …> : each water gate's length beside the river's own width at its middle (the shortest chord through it)"""
import json,sys,math
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
rows=[]
for f in sys.argv[1:]:
    for l in open(f):
        d=json.loads(l)
        if not d.get('water') or not d.get('walls'): continue
        W=unary_union([Polygon(w).buffer(0) for w in d['water'] if len(w)>3])
        for w in d['walls']:
            for a in w['water']:
                if len(a)!=2: continue
                (x0,y0),(x1,y1)=a; L=math.hypot(x1-x0,y1-y0); best=None
                for t in (.25,.5,.75):
                    m=(x0+(x1-x0)*t,y0+(y1-y0)*t)
                    if not W.contains(Point(m)): continue
                    for k in range(0,180,3):
                        c,s=math.cos(math.radians(k)),math.sin(math.radians(k)); ch=LineString([(m[0]-60000*c,m[1]-60000*s),(m[0]+60000*c,m[1]+60000*s)]).intersection(W)
                        gs=[g for g in (ch.geoms if hasattr(ch,'geoms') else [ch]) if g.distance(Point(m))<5]
                        if gs and (best is None or gs[0].length<best): best=gs[0].length
                share=LineString(a).intersection(W).length/L if L else 0
                rows.append((L/100,(best or 0)/100,share,d['kind'],d['seed'],w['stage']))
rows.sort(key=lambda r:-(r[0]/r[1] if r[1] else 99))
print(len(rows),'water gates; longer than 1.5 times the river:',sum(1 for r in rows if r[1] and r[0]>1.5*r[1]),'; over 60 m:',sum(1 for r in rows if r[0]>60))
for r in rows[:16]: print(f"  {r[3]} {r[4]} wall {r[5]}: gate {r[0]:.0f} m, river {r[1]:.0f} m there, {r[2]*100:.0f} % of the gate over water")
