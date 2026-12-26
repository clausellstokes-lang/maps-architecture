"""python3 besidesw.py <width m> <length m> <off m | 0> <file.jsonl> … : besides.py with its width, its least length and the ground about a common point as numbers (0: 8/3 of the width, which is besides.py's own 120 m at 45 m). Q=1: the total alone"""
import json,sys,os
from shapely.geometry import LineString,Polygon,Point
def pairs(d,W0,L0,OFF):
    wall=Polygon(d['walls'][-1]['ring']).buffer(0); W=[(i,w['s'],LineString(w['pts'])) for i,w in enumerate(d['net']) if w['c'] in('primary','through') and len(w['pts'])>1]; out=[]
    for a in range(len(W)):
        for b in range(a+1,len(W)):
            A,B=W[a][2],W[b][2]
            if A.distance(B)>W0: continue
            common=[Point(p) for p in (A.coords[0],A.coords[-1]) if B.distance(Point(p))<50]+[Point(p) for p in (B.coords[0],B.coords[-1]) if A.distance(Point(p))<50]
            X=A.intersection(B)
            if not X.is_empty: common+= [X] if X.geom_type=='Point' else list(getattr(X,'geoms',[X]))
            near=A.difference(wall).intersection(B.buffer(W0))
            for c in common: near=near.difference(c.buffer(OFF))
            L=near.length/100
            if L>L0:
                m=near.interpolate(near.length/2) if near.geom_type=='LineString' else max(near.geoms,key=lambda g:g.length).interpolate(.5,normalized=True)
                out.append((round(L),W[a][1],W[b][1],round(B.distance(m)/100),(round(m.x/100),round(m.y/100))))
    return sorted(out,reverse=True)
if __name__=='__main__':
    w,l,o=map(float,sys.argv[1:4]); o=o or w*8/3; rows=[]; N=0
    for f in sys.argv[4:]:
        d=json.loads(open(f).readline())
        if not d.get('walls'): continue
        N+=1; p=pairs(d,w*100,l,o*100)
        if p: rows.append((f.split('/')[-1][:-6],p))
    if not os.environ.get('Q'):
        for r in rows: print(r[0],'; '.join(f"{L} m, stages {s}/{t}, {g} m apart at {at}" for L,s,t,g,at in r[1]))
    print(f'width {w:g} length {l:g} off {o:.0f}: towns',N,'with a pair',len(rows),'pairs',sum(len(r[1]) for r in rows),'m in all',sum(x[0] for r in rows for x in r[1]))
