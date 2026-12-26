"""row6.py <town.jsonl>… : roads that touch a wall off its gates; sharpest corners over 70 m arms no gate; wall and edge to the river (m)"""
import json,sys,math
from shapely.geometry import LineString,Point,Polygon
from shapely.ops import unary_union
tot=dict(touch=0,corner=0,near=0,walls=0); 
for f in sys.argv[1:]:
    L=open(f).readlines()
    if not L: continue
    d=json.loads(L[-1]); n=f.split('/')[-1][:-6]
    if not d.get('walls'): continue
    W=unary_union([Polygon(w).buffer(0) for w in d['water'] if len(w)>3]) if d.get('water') else None
    for w in d['walls']:
        tot['walls']+=1
        r=w['ring']; R=LineString(r+r[:1]); P=Polygon(r); g=[Point(m[0] if isinstance(m[0],list) else m) for m in w['main']]+[Point(p) for a in w['water'] for p in a]; hit=[]
        for a in d['ways']:
            if len(a['pts'])<2: continue
            x=LineString(a['pts']); 
            if x.distance(R)>5: continue
            q=x.intersection(R.buffer(5))
            for s in getattr(q,'geoms',[q]):
                e=min([s.distance(h) for h in g] or [1e9])
                if e>1500 and s.length<2000: hit.append((a['id'],round(e/100),[round(v) for v in s.centroid.coords[0]]))
        if hit: tot['touch']+=1; print(n,'wall',w['stage'],'touch off gates',hit[:4])
        sh=0;at=None; T=R.length
        for i in range(int(T//500)):
            a,b,c=[R.interpolate((i*500+k)%T) for k in (-2500,0,2500)]
            if min([b.distance(h) for h in g] or [1e9])<500: continue
            t=math.degrees(math.atan2((b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x),(b.x-a.x)*(c.x-b.x)+(b.y-a.y)*(c.y-b.y)))
            if abs(t)>sh: sh=abs(t); at=(round(b.x),round(b.y))
        if sh>60: tot['corner']+=1; print(n,'wall',w['stage'],'sharpest corner over 25 m arms %.0f'%sh,at)
        if W is not None and not w['water']:
            e=[s for s in d['stages'] if s['k']==w['stage']][0].get('outline'); dw=R.distance(W)/100; de=LineString(e+e[:1]).distance(W)/100 if e else -1
            if dw<15 or 0<=de<14.5: tot['near']+=1; print(n,'wall',w['stage'],'wall to river %.1f m, edge %.1f m'%(dw,de))
print(tot)
