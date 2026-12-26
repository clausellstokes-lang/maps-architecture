"""straight.py <folder> : strip sides over 60 m whose middle runs neither at a strip's width from the wall (8 or 15 m, 1 m of room) nor beside a road (its half width, 7 to 12 m)"""
import json,glob,sys
from shapely.geometry import LineString,Point
n=0;bad=[]
for f in sorted(glob.glob(sys.argv[1]+'/relief-3000-*.jsonl')):
    d=json.loads(open(f).readlines()[-1]); R=[LineString(w['pts']) for w in d['net'] if len(w['pts'])>1 and w['c'] in('primary','through')]
    for s in d['cs']:
        if not s or not s.get('lines'): continue
        w=[q for q in d['walls'] if q['stage']==s['k']][0]['ring']; L=LineString(w+w[:1]); n+=1
        for l in s['lines']:
            for a,b in zip(l,l[1:]):
                e=LineString([a,b])
                if e.length<6000: continue
                ok=all(min(abs(L.distance(p)-800),abs(L.distance(p)-1500))<=100 or any(500<=r.distance(p)<=1300 and abs(r.distance(p)-min(r.distance(Point(a)),r.distance(Point(b))))<=100 for r in R) for p in [e.interpolate(t,normalized=True) for t in (.25,.5,.75)])
                if not ok: bad.append((f.split('/')[-1][:-6],s['k'],round(e.length/100),a))
print(n,'walls; straight sides over 60 m beside neither the wall nor a road:',len(bad)); [print(' ',b) for b in bad]
