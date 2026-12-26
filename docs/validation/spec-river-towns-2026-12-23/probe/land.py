"""Land that changes side (% of the stage's), and land against the quota. usage: land.py <jsonl>"""
import json,sys,statistics as st
from shapely.geometry import Polygon
T={}
for l in open(sys.argv[1]):
    d=json.loads(l)
    if 'walls' in d and d['stages']: T[(d['kind'],d['seed'],d['r'],d.get('tag',''))]=d
agg={}
for (k,s,r,t),d in T.items():
    b=T.get((k,s,0,''))
    for x in d['stages']:
        if not x['walled'] or not x.get('outline'): continue
        P=Polygon(x['outline']).buffer(0); q=x['landHa']/100 if x['landHa'] else 0
        o=next((y for y in b['stages'] if y['k']==x['k']),None) if b else None
        mv=100*P.symmetric_difference(Polygon(o['outline']).buffer(0)).area/2/P.area if o and o.get('outline') else None
        agg.setdefault((k,r,t,x['k']),[]).append((mv,100*(x['selHa']/x['askHa']-1),x['rings'],x['passes'],x['short']))
for k in sorted(agg):
    a=agg[k]; m=[x[0] for x in a if x[0] is not None]
    print(*k,'| n',len(a),'| moved % med',round(st.median(m),1) if m else '-','max',round(max(m),1) if m else '-','| land over asked % min',round(min(x[1] for x in a),2),'max',round(max(x[1] for x in a),2),'| rings>1',sum(x[2]>1 for x in a),'| fewer than 2 smooth passes',sum(x[3]<2 for x in a))
