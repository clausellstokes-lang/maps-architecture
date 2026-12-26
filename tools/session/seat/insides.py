"""python3 besides.py <file.jsonl> … : pairs of main roads that run side by side outside the last wall: how far one keeps within 45 m of another without meeting it (60 m about a common point left out)"""
import json,sys
from shapely.geometry import LineString,Polygon,Point
from shapely.strtree import STRtree
T=0; N=0; rows=[]
import os
LIM=int(os.environ.get('LIM','3000')); MIN=int(os.environ.get('MIN','40')); CLR=int(os.environ.get('CLR','6000'))
for f in sys.argv[1:]:
    d=json.loads(open(f).readline()); 
    if not d['walls']: continue
    N+=1; wall=Polygon(d['walls'][-1]['ring']).buffer(0)
    W=[(i,w['s'],LineString(w['pts'])) for i,w in enumerate(d['net']) if w['c'] in('primary','through') and len(w['pts'])>1]
    out=[]
    for a in range(len(W)):
        for b in range(a+1,len(W)):
            A,B=W[a][2],W[b][2]
            if A.distance(B)>LIM: continue
            common=[Point(p) for p in (A.coords[0],A.coords[-1]) if B.distance(Point(p))<50]+[Point(p) for p in (B.coords[0],B.coords[-1]) if A.distance(Point(p))<50]
            X=A.intersection(B)
            if not X.is_empty: common+= [X] if X.geom_type=='Point' else list(getattr(X,'geoms',[X]))
            near=A.intersection(wall).intersection(B.buffer(LIM)).difference(Point(d['centre']).buffer(15000))
            for c in common: near=near.difference(c.buffer(CLR))
            L=near.length/100
            if L>MIN:
                m=near.interpolate(near.length/2) if near.geom_type=='LineString' else max(near.geoms,key=lambda g:g.length).interpolate(.5,normalized=True)
                out.append((round(L),W[a][1],W[b][1],round(B.distance(m)/100),(round(m.x/100),round(m.y/100))))
    if out: rows.append((f.split('/')[-1][:-6],sorted(out,reverse=True)))
for r in rows: print(r[0],'; '.join(f"{L} m, stages {s}/{t}, {g} m apart at {at}" for L,s,t,g,at in r[1]))
print('towns',N,'with a pair over 150 m',len(rows),'m in all',sum(x[0] for r in rows for x in r[1]))
