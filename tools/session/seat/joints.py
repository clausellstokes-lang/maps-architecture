"""python3 joints.py <town line file> [out.png] : at each end of a near stretch of the later wall, what keeps a joint away; and a picture"""
import json,sys,math
from PIL import Image,ImageDraw,ImageFont
f=sys.argv[1]; t=[json.loads(l) for l in open(f)][-1]
xy=lambda p:(p[0],p[1]) if isinstance(p,list) else (p['x'],p['y'])
W=t['walls']; a=[xy(p) for p in W[0]['ring']]; b=[xy(p) for p in W[1]['ring']]
from shapely.geometry import LineString,Point,Polygon
A=LineString(a+[a[0]]); B=LineString(b+[b[0]])
n=int(B.length/500); near=[]
for i in range(n):
    p=B.interpolate(i*500); d=A.distance(p)
    if d<15000: near.append((p.x,p.y,d))
if not near: print('nowhere near'); sys.exit()
cx=sum(p[0] for p in near)/len(near); cy=sum(p[1] for p in near)/len(near); S=60000; Z=1300
im=Image.new('RGB',(Z,Z),(250,248,242)); d=ImageDraw.Draw(im); q=lambda p:((p[0]-cx+S/2*1.0)/S*Z*1.0,(cy-p[1]+S/2)/S*Z)
for w in t.get('water') or []:
    r=[q(xy(p)) for p in w]
    if len(r)>2: d.polygon(r,fill=(158,196,224))
for k in t.get('net') or []:
    r=[q(xy(p)) for p in k['pts']]
    if len(r)>1: d.line(r,fill=(70,66,62) if k['c']=='primary' else (190,180,168),width=4 if k['c']=='primary' else 1)
d.line([q(p) for p in a+[a[0]]],fill=(178,44,44),width=6); d.line([q(p) for p in b+[b[0]]],fill=(30,90,170),width=6)
for g in W[0].get('main') or []:
    for p in (g if isinstance(g[0],list) else [g]): x,y=q(xy(p)); d.ellipse([x-8,y-8,x+8,y+8],outline=(178,44,44),width=3)
for g in W[1].get('main') or []:
    for p in (g if isinstance(g[0],list) else [g]): x,y=q(xy(p)); d.ellipse([x-8,y-8,x+8,y+8],outline=(30,90,170),width=3)
if len(sys.argv)>2: im.save(sys.argv[2])
print(f.split('/')[-1],'near samples',len(near),'least %.0f m'%(min(p[2] for p in near)/100),'centre of the stretch',round(cx),round(cy))
