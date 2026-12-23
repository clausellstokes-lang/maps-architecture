import json
from shapely.geometry import Polygon,LineString,Point
for l in open('/home/user/maps-scratch/out/dump.jsonl'):
    d=json.loads(l); m=lambda r:[(x/100,y/100) for x,y in r]
    core=Polygon(m(d['core'])); W=[Polygon(m(w)).buffer(0) for w in d['water']]
    for n in('outline','boundary'):
        o=Polygon(m(d[n])); out=core.buffer(0).difference(o.buffer(0))
        print('stage',d['k'],n,'valid',o.is_valid,'core ha outside',round(out.area/1e4,3),'least distance',round(o.exterior.distance(core.exterior),2))
        for g in list(getattr(out,'geoms',[out]))[:6]:
            if g.is_empty: continue
            c=g.centroid; print('   piece m2',round(g.area),'at',round(c.x),round(c.y),'depth outside',round(max(o.exterior.distance(Point(p)) for p in g.exterior.coords),1),'to water',[round(w.distance(c),1) for w in W][:4],'nearest gate',round(min(c.distance(Point(p)) for p in m(d['placed']))))
        q=min((o.exterior.distance(Point(p)),p) for p in m(d['core'])); print('   nearest core point',q,'to water',[round(w.distance(Point(q[1])),1) for w in W][:4],'water area',[round(w.area) for w in W][:4])
