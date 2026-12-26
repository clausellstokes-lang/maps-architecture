"""python3 watergates.py <folder>… : walls that cross water, how often, and crossings of one wall that follow each other within 400 m of wall"""
import json,glob,sys
from shapely.geometry import LineString,Point,Polygon
tot=0; walls=0; many=[]
for d in sys.argv[1:]:
    for f in sorted(glob.glob(d+'/*.jsonl')):
        t=[json.loads(l) for l in open(f)][-1]
        for i,w in enumerate(t.get('walls') or []):
            tot+=1; g=w.get('water') or []
            if not g: continue
            walls+=1; r=[tuple(p) if isinstance(p,list) else (p['x'],p['y']) for p in w['ring']]; L=LineString(r+[r[0]])
            at=sorted(L.project(Point((q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2)) for q in g); n=len(at)
            gaps=[((at[(k+1)%n]-at[k])%L.length)/100 for k in range(n)] if n>1 else []
            wd=[((q[0][0]-q[1][0])**2+(q[0][1]-q[1][1])**2)**.5/100 for q in g]
            many.append((sum(1 for x in gaps if x<400),n,f.split('/')[-1][:-6],i+1,[round(x) for x in gaps],[round(x) for x in wd]))
print(tot,'walls,',walls,'cross water')
for m in sorted(many,reverse=True): print('  %s wall %d: %d crossings, %d pairs within 400 m; along the wall %s; lengths %s'%(m[2],m[3],m[1],m[0],m[4],m[5]))
