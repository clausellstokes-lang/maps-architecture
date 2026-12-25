import json,math
from shapely.geometry import Polygon,Point
R='/home/user/maps-scratch/waves/reader-runs/'; O='/home/user/maps-architecture/docs/validation/ribbon-switch-2026-12-25/README.md'
rows=[]
for t in ['flat_1','flat_2','flat_9','river_9','river_413','relief-60_1','relief-60_6','relief-60_64','relief-60_20_coarse','relief-3000_1','relief-3000_100_coarse']:
    d=json.load(open(R+f's10d/{t}.json'));st=d['stages'];K=st[-1];W=Polygon([s['wall'] for s in st if s.get('wall')][-1]).buffer(0);rb=K['ribbon']['roads'];ap=len(d['s6']['apart'])
    un=len(K['unserved'])+K['short']
    rows.append(f"| {t.replace('_',' ')} | {sum(1 for s in st if s.get('wall'))} | {K['addedHa']:.0f} | {max(x['landHa'] for x in rb)/K['addedHa']:.2f} | {sum(1 for x in rb if x['weight']==0)} of {len(rb)} | {max(Point(p).distance(W) for p in K['outline'])/100:.0f} | {len(K['roads'])} ({sum(r['forked'] for r in K['roads'])})"+(f", {un} short" if un else '')+f" | {len(K['ribbon']['rows']['rows'])} | {len(d['districts'])-ap} / {d['s6']['nd']} / {ap} |")
s=open(O).read().replace('@@TOWNS@@','\n'.join(rows)); open(O,'w').write(s); print('\n'.join(rows))
