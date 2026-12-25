import json,sys,glob
from shapely.geometry import Polygon,Point,LineString
from shapely.ops import unary_union
for f in sorted(glob.glob('s8wide/*.json')):
    d=json.load(open(f)); st=d['stages'];K=st[-1];W=Polygon([s['wall'] for s in st if s.get('wall')][-1]).buffer(0)
    B=[(b['d'],b['interior'],Polygon(r).buffer(0)) for b in d['blocks'] for r in b['rings'] if len(r)>2]
    out=[b for b in B if not W.contains(b[2].representative_point())]
    A=sorted(b[2].area/1e4 for b in out)
    U=unary_union([b[2] for b in B]); ways=unary_union([LineString(w['pts']).buffer(350 if w['c']=='lane' else 700) for w in d['ways'] if len(w['pts'])>1])
    D=[Polygon(r).buffer(0) for x in d['districts'] for r in x['rings']]
    unc=unary_union(D).difference(U.buffer(300)).difference(ways)
    big=[(round(p.area/1e4),round(p.representative_point().x/100),round(p.representative_point().y/100),'in' if W.contains(p.representative_point()) else 'out') for p in getattr(unc,'geoms',[unc]) if p.area>1.5e7]
    print(d['spec'],'bugs',d['bugs'],'blocks out',len(out),'median',round(A[len(A)//2]),'max',round(A[-1]),'over 7000',[(round(b[2].area/1e4),round(b[2].representative_point().x/100),round(b[2].representative_point().y/100)) for b in out if b[2].area>7e7],'how',dict(__import__('collections').Counter(b['how'] for b in d['blocks'])),'land in a district, in no block (m2)',big[:8])
