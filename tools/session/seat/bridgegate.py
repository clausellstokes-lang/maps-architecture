"""python3 bridgegate.py <file.jsonl> … : walls that run along the water, the bridges near them, and whether a gate opens onto one"""
import json,sys
from shapely.geometry import LineString,Polygon,Point
from shapely.ops import unary_union
N=B=0; out=[]
for f in sys.argv[1:]:
    d=json.loads(open(f).readline())
    if not d['walls'] or not d['water']: continue
    N+=1; W=unary_union([Polygon([tuple(p) if isinstance(p,list) else (p['x'],p['y']) for p in w]).buffer(0) for w in d['water'] if len(w)>3])
    for i,w in enumerate(d['walls']):
        ring=LineString(w['ring']+w['ring'][:1]); wall=Polygon(w['ring']).buffer(0)
        along=ring.intersection(W.buffer(3500)).length/100; cross=ring.intersection(W).length/100
        if along<250 or len(w['water'])>0: continue
        gates=[(m[0] if isinstance(m[0],list) else m) for m in w['main']]
        X=[]
        for r in d['net']:
            if r['c'] not in('primary','through') or len(r['pts'])<2: continue
            x=LineString(r['pts']).intersection(W)
            for g in (getattr(x,'geoms',[x]) if not x.is_empty else []): X.append((g.interpolate(.5,normalized=True) if g.length else g, g.length/100, r['s']))
        near=sorted([(round(ring.distance(p)/100),round(L),s,round(min(Point(q).distance(p) for q in gates)/100)) for p,L,s in X])[:3]
        B+=1; ok=any(g<=150 and a<=120 for a,L,s,g in near)
        gw=round(min(Point(q).distance(W) for q in gates)/100) if gates else None
        out.append((ok,f.split('/')[-1][:-6],'wall',i+1,'along the water %d m'%along,'crosses %d m'%cross,'gates',len(gates),'nearest gate to water %s m'%gw,'bridges (from the wall, long, stage, from a gate):',near))
for o in sorted(out): print(*o[1:]) if not o[0] else None
print('towns',N,'walls along the water',B,'with a gate at a bridge',sum(1 for o in out if o[0]))
