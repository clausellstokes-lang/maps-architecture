import json,sys
from shapely.geometry import Polygon,LineString
from shapely.strtree import STRtree
from shapely.validation import make_valid
P=lambda r: make_valid(Polygon([(x/100,y/100) for x,y in r]))
for l in open(sys.argv[1]):
    d=json.loads(l); W=[LineString([(x/100,y/100) for x,y in p]) for p in [w['pts'] for w in d['net']]+d['s8']['lanes'] if len(p)>1]; T=STRtree(W); w=P(d['walls'][-1]['ring'])
    for b in d['s8']['blocks']:
        if len(b['kerb'])<3: continue
        p=P(b['kerb']); g=T.query_nearest(p,return_distance=True)[1].min()
        if g>15 or (p.area>7000) or b['how']=='unresolved':
            c=p.representative_point(); print(d['kind'],d['seed'],b['how'],round(p.area),'road',round(g,1),'at',(round(c.x),round(c.y)),'inside' if w.contains(c) else 'outside','wall',round(w.exterior.distance(p),1),'thin',round(2*p.area/p.length,1),[(x['kind'],round(x['ha'],2),x['n']) for x in d['six']['g']['d'] if abs((x['c']['x'])/100-c.x)<60 and abs(x['c']['y']/100-c.y)<60], 'near lane start',min([round(LineString([(q['x']/100,q['y']/100) for q in z['points']]).distance(p),1) for z in d.get('lots',{}).get('lanes',[])] or [None]))
