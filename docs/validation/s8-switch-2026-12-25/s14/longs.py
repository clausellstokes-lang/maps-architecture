import json,sys,glob,os,math,collections
from shapely.geometry import Polygon
for f in sorted(glob.glob(sys.argv[1]+'/*.jsonl')):
    t=json.loads(open(f).readline()); R=collections.defaultdict(list)
    if not t.get('s8'): continue
    for q in t['s8']['dis']:
        for r in q['rungs']: R[r['face']].append(r)
    for b in t['s8']['blocks']:
        if len(b['kerb'])<3: continue
        p=Polygon(b['kerb']).buffer(0); m=p.minimum_rotated_rectangle
        if m.geom_type!='Polygon': continue
        xs=list(m.exterior.coords); s=sorted([math.dist(xs[0],xs[1])/100,math.dist(xs[1],xs[2])/100])
        if s[1]>160.05:
            c=p.representative_point(); C=collections.OrderedDict()
            for r in R[b['face']]: k=f"{r['rung']}:{r.get('why') or r['outcome']}"; C[k]=C.get(k,0)+1
            print(os.path.basename(f)[:-6],round(c.x/100),round(c.y/100),f'{s[1]:.0f}x{s[0]:.0f}',round(p.area/1e4),b['how'],' '.join(f'{k}*{v}' for k,v in C.items()))
