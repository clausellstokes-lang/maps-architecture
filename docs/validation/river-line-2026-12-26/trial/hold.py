"""hold.py: the 91 moved rivers: how far the drawn outline stands from the exact one (discs of the half-width along the course), before and after; how far the course moved; on the map."""
import json,glob,math
from multiprocessing import Pool
from shapely.geometry import LineString,Point,box,Polygon
from shapely.ops import unary_union
load=lambda t:{d['id']:d for f in glob.glob(t+'-?.jsonl') for d in map(json.loads,open(f))}
def exact(d,h):
    c=d['course'][0]; w=d['widths'][0]; P=[]
    for i in range(len(c)-1):
        a,b=c[i],c[i+1]; 
        if max(abs(a[0]),abs(a[1]))>(h+100)*100: continue
        P.append(unary_union([Point(a[0]/100,a[1]/100).buffer(w[i]/200,16),Point(b[0]/100,b[1]/100).buffer(w[i+1]/200,16)]).convex_hull)
    return unary_union(P)
def far(d):
    h=d['reach'][0]/160; e=exact(d,h).boundary; m=0; at=None; b=box(-h+20,-h+20,h-20,h-20); E=exact(d,h).boundary.intersection(b)
    W=unary_union([Polygon([(x/100,y/100) for x,y in p[0]],[[(x/100,y/100) for x,y in q] for q in p[1:]]) for p in d['water']]).boundary
    for g in (E.geoms if hasattr(E,'geoms') else [E]):
        n=int(g.length//4) if g.length else 0
        for k in range(n):
            p=g.interpolate(4*k); q=p.distance(W)
            if q>m: m,at=q,(round(p.x),round(p.y))
    return m,at
def one(x):
    a,b=x; h=a['reach'][0]/160; A,B=[LineString([(u/100,v/100) for u,v in d['course'][0]]) for d in x]
    mv=max((A.distance(Point(B.interpolate(10*k))) for k in range(int(B.length//10)) if max(map(abs,B.interpolate(10*k).coords[0]))<h),default=0)
    return a['id'],far(a),far(b),mv
if __name__=='__main__':
    O,N=load('base'),load('p7'); L=[(O[i],N[i]) for i in O if O[i]['dB']!=N[i]['dB']]
    with Pool(2) as p: R=p.map(one,L,chunksize=2)
    json.dump(R,open('hold.json','w'))
    for k,n in ((1,'before'),(2,'after')): print(n,'over 5 m',sum(r[k][0]>5 for r in R),'over 10 m',[(r[0],round(r[k][0],1),r[k][1]) for r in R if r[k][0]>10],'most',round(max(r[k][0] for r in R),1))
    s=sorted(r[3] for r in R); print('course moved, m: median',round(s[len(s)//2]),'90 %',round(s[int(.9*len(s))]),'most',sorted([(round(r[3]),r[0]) for r in R])[-6:])
