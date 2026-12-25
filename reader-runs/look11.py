import json,sys,glob
from shapely.geometry import LineString,Point,Polygon
def ang(a,b):
    import math
    c=(a[0]*b[0]+a[1]*b[1])/(math.hypot(*a)*math.hypot(*b)); return math.degrees(math.acos(max(-1,min(1,c))))
for d0 in sys.argv[1:]:
  tot=0;nw=0;long_=0
  print('##',d0)
  for f in sorted(glob.glob(d0+'/*.json')):
    d=json.load(open(f)); st=d['stages']; K=st[-1]
    if not K.get('outline'): print(f,'folded');continue
    wall=[s['wall'] for s in st if s.get('wall')][-1]; W=Polygon(wall).buffer(0); E=Polygon(K['outline']).buffer(0)
    W0=W.buffer(8000)
    row=[]
    ways={w['id']:w for w in d['ways']}
    old=[LineString(w['pts']) for w in d['ways'] if w['c'] in('primary','through') and w['s']<K['k'] and len(w['pts'])>1]
    for r in K['roads']:
        l=LineString(r['pts']); near=l.intersection(W0).difference(W).length/100; nw+=near; tot+=1; long_+=near>200
        p0=l.interpolate(0);p1=l.interpolate(10000)
        # angle to standing road
        o=min(old,key=lambda q:q.distance(Point(r['pts'][0]))); s=o.project(p0); a=99
        qs=[o.interpolate(min(o.length,s+10000)),o.interpolate(max(0,s-10000))]; q=max(qs,key=lambda q:E.distance(q)*1.0 if E.distance(q)>0 else 0)
        a=ang((p1.x-p0.x,p1.y-p0.y),(q.x-p0.x,q.y-p0.y))
        fr=250000-max(abs(p0.x),abs(p0.y))
        par=sum(1 for t in range(200,int(l.length/100),20) if min(o.distance(l.interpolate(t*100)) for o in old)<10000)*20
        row.append(f"{'F' if r.get('forked') else 'a'}{near:.0f}/{a:.0f}°/fr{fr/100:.0f}/L{l.length/100:.0f}/par{par}/x{'1' if l.intersects(E.exterior) else '0'}")
    print(d['spec'],K['count']['n'],'c',K['c'],'short',K['short'],'uns',[(u['why']) for u in K['unserved']],' '.join(row))
  print('roads',tot,'near wall km',round(nw/1000,1),'>200m',long_)
