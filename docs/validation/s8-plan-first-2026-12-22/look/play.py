import json,sys
sys.path.insert(0,'/home/user/maps-scratch/visual')
from compare import load
from shapely.geometry import Polygon,LineString
from shapely.ops import unary_union
K=int(sys.argv[1]) if len(sys.argv)>1 else 0
A,B=load('base-i1.json'),load('lay-i1.json')
d=Polygon([(p['x'],p['y']) for p in A['districts'][K][0]]).buffer(0)
ev=json.load(open('count-i1.json.ev')); last=0; n=t=0; miss=0; allT=0
for tot,ring in ev:
    pcs=tot-last; last=tot; allT+=pcs
    if not ring: miss+=1; continue
    if d.contains(Polygon([(p['x'],p['y']) for p in ring]).buffer(0).representative_point()): n+=1; t+=pcs
print('reads all',len(ev),'pieces all',allT,'refused',miss,'| district',K,'reads',n,'pieces',t)
xs=[p[0] for p in d.exterior.coords]; ys=[p[1] for p in d.exterior.coords]; x0,y1=min(xs)-300,max(ys)+300
q=lambda cs:[v for x,y in cs for v in (round((x-x0)/10),round((y1-y)/10))]
out={'w':round((max(xs)-min(xs)+600)/10),'h':round((max(ys)-min(ys)+600)/10),'trials':n,'pieces':t}
for tag,D in (('today',A),('new',B)):
    bl=[p for p in D['P'] if d.contains(p.representative_point())]
    U=unary_union(bl).buffer(260,join_style=2).buffer(-260,join_style=2)
    if U.geom_type!='Polygon': U=max(U.geoms,key=lambda g:g.area)
    pieces=[U]; steps=[]
    for w in D['ways']:
        if w['class']!='lane': continue
        l=LineString([(p['x'],p['y']) for p in w['line']])
        if not d.contains(l.interpolate(.5,normalized=True)): continue
        i=max(range(len(pieces)),key=lambda i:pieces[i].intersection(l).length); pc=pieces.pop(i)
        steps.append([q(l.coords),q(pc.simplify(40).exterior.coords)])
        r=pc.difference(l.buffer(170,cap_style=3)); pieces+= [g for g in (r.geoms if hasattr(r,'geoms') else [r]) if g.area>2e5]
    out[tag]={'solid':q(U.simplify(10).exterior.coords),'steps':steps,'blocks':len(bl)}
    print(tag,'streets',len(steps),'pieces left',len(pieces),'finished blocks',len(bl))
json.dump(out,open('page/play.json','w'),separators=(',',':'))
import os; print('kb',os.path.getsize('page/play.json')//1024, out['w'],out['h'])
