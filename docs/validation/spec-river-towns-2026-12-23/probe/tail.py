"""How far the last stage's edge reaches beyond the last wall. usage: tail.py <jsonl>..."""
import json,sys,math
from shapely.geometry import Polygon,Point
for f in sys.argv[1:]:
    for l in open(f):
        d=json.loads(l)
        if 'walls' not in d or not d['walls']: continue
        W=Polygon(d['walls'][-1]['ring']).buffer(0); s=[x for x in d['stages'] if x.get('outline')][-1]
        if s['walled']: continue
        E=Polygon(s['outline']).buffer(0); 
        far=E.difference(W.buffer(30000)); water=0
        for w in d['water']: water+=Polygon(w).buffer(0).intersection(E.difference(W)).area
        print(d['kind'],d['seed'],d['r'],d.get('tag',''),'| farthest m',round(max(W.distance(Point(p)) for p in s['outline'])/100),'| ha over 300 m out',round(far.area/1e8,1),'| ha of water in the ring',round(water/1e8,1),'| rings',s['rings'])
