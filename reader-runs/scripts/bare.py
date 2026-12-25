import json,sys,glob
from shapely.geometry import Polygon
from shapely.ops import unary_union
for f in sorted(glob.glob(sys.argv[1]+'/*.json')):
    d=json.load(open(f)); st=d['stages']; K=st[-1]
    if not K.get('outline'): continue
    W=Polygon([s['wall'] for s in st if s.get('wall')][-1]).buffer(0); E=Polygon(K['outline']).buffer(0)
    wat=unary_union([Polygon(w).buffer(0) for w in d['water']]) if d['water'] else Polygon()
    P=[(x['id'],Polygon(r).buffer(0)) for x in d['districts'] for r in x['rings']]
    D=unary_union([p for _,p in P])
    left=E.difference(W.buffer(1500)).difference(wat).difference(D.buffer(1))
    g=[left] if left.geom_type=='Polygon' else list(getattr(left,'geoms',[]))
    med=lambda l:sorted(l)[len(l)//2] if l else 0
    ins=[sum(Polygon(r).area for r in x['rings'])/1e8 for x in d['districts'] if x['rings'] and W.contains(Polygon(x['rings'][0]).buffer(0).representative_point())]
    out=[sum(Polygon(r).area for r in x['rings'])/1e8 for x in d['districts'] if x['rings'] and not W.contains(Polygon(x['rings'][0]).buffer(0).representative_point())]
    print(d['spec'],'in',len(ins),'med',round(med(ins),1),'out',len(out),'ha',[round(a,1) for a in sorted(out)],'land in no district (m2):',[(round(p.area/1e4),round(p.representative_point().x/100),round(p.representative_point().y/100)) for p in sorted(g,key=lambda p:-p.area) if p.area>3e6][:6])
