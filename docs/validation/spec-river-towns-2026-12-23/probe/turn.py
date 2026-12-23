"""The edge's turn where a main road crosses it (signed, outward +). usage: turn.py <arm m> <jsonl>... [-w: the wall instead of the edge]"""
import json,sys,math,statistics as st
from shapely.geometry import LineString,Polygon,Point
arm=float(sys.argv[1]); agg={}; seen=set()
for f in [a for a in sys.argv[2:] if a!='-w']:
    for l in open(f):
        d=json.loads(l)
        if 'walls' not in d: continue
        key=(d['kind'],d['r'],d.get('tag','')); 
        for w in d['walls']:
            if key+(d['seed'],w['stage']) in seen: continue
            seen.add(key+(d['seed'],w['stage']))
            s=next(x for x in d['stages'] if x['k']==w['stage']); o=w['ring'] if '-w' in sys.argv else s['outline']
            r=[(x/100,y/100) for x,y in o]
            if Polygon(r).exterior.is_ccw is False: r=r[::-1]
            R=LineString(r+r[:1]); L=R.length
            for g in w['main']:
                p=Point(g[0]/100,g[1]/100)
                if R.distance(p)>30: continue
                u=R.project(p); v=R.interpolate(u); a=R.interpolate((u-arm)%L); b=R.interpolate((u+arm)%L)
                t=math.degrees(math.atan2(b.y-v.y,b.x-v.x)-math.atan2(v.y-a.y,v.x-a.x)); t=(t+180)%360-180
                # how far v stands outside the chord a-b
                c=math.dist((a.x,a.y),(b.x,b.y)); h=((b.y-a.y)*(v.x-a.x)-(b.x-a.x)*(v.y-a.y))/c
                agg.setdefault(key+(w['stage'],),[]).append((t,h))
for k in sorted(agg):
    a=[x[0] for x in agg[k]]; h=[x[1] for x in agg[k]]
    print(*k,'| gates',len(a),'| over 10 out',sum(x>10 for x in a),'over 20',sum(x>20 for x in a),'| med',round(st.median(a),1),'worst',round(max(a)),'most inward',round(min(a)),'| m outside the chord med',round(st.median(h),1),'max',round(max(h),1))
