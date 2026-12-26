"""python3 sharedwalls.py <folder of town lines> : two-walled towns: how much of the later wall lies on the older one, how much near it, and the corners"""
import json,glob,sys
from shapely.geometry import LineString,Point
for f in sorted(glob.glob(sys.argv[1]+'/*.jsonl')):
    for l in open(f):
        t=json.loads(l); W=t.get('walls') or []
        if len(W)<2: print(f.split('/')[-1][:-6],'one wall'); continue
        r=[[(p[0]/100,p[1]/100) if isinstance(p,list) else (p['x']/100,p['y']/100) for p in w['ring']] for w in W]
        a=LineString(r[0]+[r[0][0]]); b=LineString(r[1]+[r[1][0]])
        n=int(b.length/5); on=near=0; least=1e9
        for i in range(n):
            d=a.distance(b.interpolate(i*5))
            if d<2: on+=5
            elif d<150: near+=5; least=min(least,d)
        st=t['stages'][1] if len(t.get('stages') or [])>1 else {}
        print(f.split('/')[-1][:-6],'later wall %d m, on the older one %d, near it (2 to 150 m) %d, least %.0f'%(b.length,on,near,least if near else -1),'| land %s asked %s'%(st.get('landHa'),st.get('askHa')))
