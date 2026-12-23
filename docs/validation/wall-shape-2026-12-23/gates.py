"""How far does the wall turn, and which way, at each gate; and how far would a gate have to move to stand in a straight stretch."""
import sys,math
sys.path.insert(0,'/home/user/maps-architecture/docs/validation/wall-shape-2026-12-23')
from sketch import town,rounded,runs,largest
from shapely.geometry import Polygon,LineString,Point
def at(ring,s,L): return ring.interpolate(s%L).coords[0]
def turn(ring,s,L,arm,sign):
    a,b,c=at(ring,s-arm,L),at(ring,s,L),at(ring,s+arm,L)
    h1=math.atan2(b[1]-a[1],b[0]-a[0]); h2=math.atan2(c[1]-b[1],c[0]-b[0])
    t=math.degrees((h2-h1+math.pi)%(2*math.pi)-math.pi)*sign
    # distance of the gate from the chord between its neighbours
    dx,dy=c[0]-a[0],c[1]-a[1]; d=abs((b[0]-a[0])*dy-(b[1]-a[1])*dx)/math.hypot(dx,dy)
    return t,d
def tell(name,line,gates,arm):
    P=Polygon(line); sign=1 if P.exterior.is_ccw else -1
    ring=LineString(P.exterior.coords); L=ring.length
    T=[turn(ring,ring.project(Point(g)),L,arm,sign) for g in gates]
    out=[t for t,_ in T]
    print(name,'gates',len(T),'turn outward at the gate, deg:',[round(t) for t in out],'| out>10:',sum(t>10 for t in out),'straight:',sum(abs(t)<=10 for t in out),'in:',sum(t<-10 for t in out),'| to the chord, m:',[round(d,1) for _,d in T])
    # every bend of the line
    pts=list(P.exterior.coords)[:-1]; n=len(pts); B=[]
    for i in range(n):
        a,b,c=pts[i-1],pts[i],pts[(i+1)%n]
        h1=math.atan2(b[1]-a[1],b[0]-a[0]); h2=math.atan2(c[1]-b[1],c[0]-b[0])
        B.append(math.degrees((h2-h1+math.pi)%(2*math.pi)-math.pi)*sign)
    seg=[math.dist(pts[i],pts[(i+1)%n]) for i in range(n)]
    print('    corners',n,'outward bends',sum(b>1 for b in B),'of them 5..25 deg',sum(5<b<=25 for b in B),'>25',sum(b>25 for b in B),'inward bends',sum(b<-1 for b in B),'median stretch m',round(sorted(seg)[n//2]))
for name in ('flat-101-city-town','river-303-city-town'):
    svg,walls,prim,gates=town(name)
    for k,w in enumerate(walls):
        poly=Polygon(w)
        if not poly.is_valid: poly=largest(poly.buffer(0))
        g0=[g for g in gates if poly.exterior.distance(Point(g))<3]
        tell(name+' wall %d today '%(k+1),list(poly.exterior.coords),g0,35)
        new=rounded(poly,100)
        cr=[]
        for l in prim:
            i=l.intersection(LineString(new.exterior.coords))
            for c in (list(i.geoms) if hasattr(i,'geoms') else ([] if i.is_empty else [i])):
                if c.geom_type=='Point': cr.append(c.coords[0])
        tell(name+' wall %d sketch'%(k+1),runs(new,cr,70),cr,70)
