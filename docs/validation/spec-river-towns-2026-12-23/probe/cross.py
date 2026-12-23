"""Where a walled stage's edge (or its wall, -w) crosses a river: the turn across the whole crossing (70 m arms from each bank, outward +), and how
squarely the line from bank to bank stands over the river (90 = square). A dip into the water and back to the same bank is counted apart."""
import json,sys,math,statistics as st
from shapely.geometry import LineString,Polygon,Point
from shapely.ops import split
W='-w' in sys.argv; V='-v' in sys.argv; agg={}
def ang(a,b): return math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))
for f in [a for a in sys.argv[1:] if a[0]!='-']:
    for l in open(f):
        d=json.loads(l)
        if 'walls' not in d or d['kind']=='flat': continue
        waters=[Polygon([(x/100,y/100) for x,y in w]).buffer(0) for w in d['water']]
        for w in d['walls']:
            s=next(x for x in d['stages'] if x['k']==w['stage']); r=[(x/100,y/100) for x,y in (w['ring'] if W else s['outline'])]
            if not Polygon(r).exterior.is_ccw: r=r[::-1]
            R=LineString(r+r[:1]); L=R.length; dbl=LineString(r+r+r[:1])
            for w_ in waters:
                if not w_.intersects(R): continue
                g=R.intersection(w_); parts=[q for q in getattr(g,'geoms',[g]) if q.geom_type=='LineString']
                iv=sorted((min(R.project(Point(q.coords[0])),R.project(Point(q.coords[-1]))),q.length) for q in parts)
                for q in parts:
                    a,b=q.coords[0],q.coords[-1]; m=R.project(q.interpolate(.5,normalized=True)); u0=(m-q.length/2)%L; u1=(m+q.length/2)%L
                    if q.length<3: continue
                    try: cut=sorted(x.area for x in split(w_,LineString([q.interpolate(0).coords[0],*q.coords[1:-1],q.interpolate(q.length).coords[0]]).buffer(0.05).exterior).geoms)
                    except Exception: cut=[0]
                    e=[x.area for x in (lambda z: list(getattr(z,'geoms',[z])))(w_.difference(q.buffer(0.05)))]; e.sort()
                    small=e[-2] if len(e)>1 else 0; key=(d['kind'],d['r'],w['stage'])
                    if small<4000: agg.setdefault(key,{}).setdefault('dip',[]).append(q.length); continue
                    at=lambda u:R.interpolate(u%L).coords[0]
                    A0,A1,B0,B1=at(u0-70),at(u0),at(u1),at(u1+70)
                    t=(ang(B0,B1)-ang(A0,A1)+180)%360-180
                    X=w_.exterior; T=[]
                    for p in (A1,B0):
                        v=X.project(Point(p)); T.append(ang(X.interpolate((v-25)%X.length).coords[0],X.interpolate((v+25)%X.length).coords[0]))
                    c=ang(A1,B0); sq=[]
                    for z in T:
                        k=abs((c-z+90)%180-90); sq.append(k)
                    agg.setdefault(key,{}).setdefault('x',[]).append((t,sum(sq)/2,math.dist(A1,B0),w_.distance(Point(0,0)) and 2*w_.area/w_.length,d['seed']))
                    # the squarest crossing with either end moved at most 40 m along its bank (the trace's band)
                    va,vb=X.project(Point(A1)),X.project(Point(B0)); best=min((math.dist(X.interpolate((va+i)%X.length).coords[0],X.interpolate((vb+j)%X.length).coords[0]),i,j) for i in range(-40,41,5) for j in range(-40,41,5))
                    pa,pb=X.interpolate((va+best[1])%X.length).coords[0],X.interpolate((vb+best[2])%X.length).coords[0]; c2=ang(pa,pb); q2=[]
                    for p in (pa,pb):
                        v=X.project(Point(p)); z=ang(X.interpolate((v-25)%X.length).coords[0],X.interpolate((v+25)%X.length).coords[0]); q2.append(abs((c2-z+90)%180-90))
                    agg[key].setdefault('b',[]).append((sum(q2)/2,best[0]))
                    if V: print(*key,'seed',d['seed'],'turn',round(t),'squareness',round(sum(sq)/2),'length m',round(math.dist(A1,B0)),'| ends moved 40 m at most: squareness',round(sum(q2)/2),'length',round(best[0]))
for k in sorted(agg):
    x=agg[k].get('x',[]); dp=agg[k].get('dip',[])
    if x: print(*k,'| crossings',len(x),'towns',len({q[4] for q in x}),'| over 10 out',sum(q[0]>10 for q in x),'| turn med',round(st.median(q[0] for q in x)),'worst',round(max(q[0] for q in x)),'| square: med',round(st.median(q[1] for q in x)),'worst',round(min(q[1] for q in x)),'under 60:',sum(q[1]<60 for q in x),'| length med',round(st.median(q[2] for q in x)),'max',round(max(q[2] for q in x)),'| dips',len(dp),'| within the band: square med',round(st.median(q[0] for q in agg[k]['b'])),'worst',round(min(q[0] for q in agg[k]['b'])),'under 60:',sum(q[0]<60 for q in agg[k]['b']))
    else: print(*k,'| crossings 0 | dips',len(dp))
