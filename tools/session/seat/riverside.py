import json,glob,sys,statistics as st
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
rows=[]
for f in sys.argv[1:]:
    for l in open(f):
        try: r=json.loads(l)
        except Exception: continue
        if not r.get('water') or not r.get('walls'): continue
        W=unary_union([Polygon(w).buffer(0) for w in r['water'] if len(w)>3])
        c=Point(r['centre'])
        for w in r['walls']:
            P=Polygon(w['ring']).buffer(0)
            wet=P.intersection(W).area
            D=P.difference(W); gs=list(D.geoms) if D.geom_type=='MultiPolygon' else [D]
            gs=sorted([g.area for g in gs],reverse=True); tot=sum(gs)
            g=[ ((a[0][0]-a[1][0])**2+(a[0][1]-a[1][1])**2)**.5/100 for a in w['water'] if len(a)==2]
            peri=P.exterior.length
            rows.append(dict(kind=r['kind'],seed=r['seed'],stage=w['stage'],ha=tot/1e8,big=gs[0]/tot,far=(gs[1]/tot if len(gs)>1 else 0),wet=wet/1e8,n=len(w['water']),width=g,c=c.distance(W)/100, wetlen=P.boundary.intersection(W).length/peri))
for x in rows: print(f"{x['kind']:12s} {x['seed']:4d} wall {x['stage']} land {x['ha']:6.1f} ha  larger bank {x['big']:.2f} smaller {x['far']:.2f}  water gates {x['n']} widths {[round(v) for v in x['width']]}  centre to water {x['c']:.0f} m")
def med(v): return st.median(v) if v else None
for s in sorted({x['stage'] for x in rows}):
    q=[x for x in rows if x['stage']==s]; print('stage',s,'walls',len(q),'cross the river',sum(1 for x in q if x['n']>0),'smaller bank median',round(med([x['far'] for x in q]),2),'min/max',round(min(x['far'] for x in q),2),round(max(x['far'] for x in q),2),'width median',med([round(v) for x in q for v in x['width']]))
