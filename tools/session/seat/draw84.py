import json,math
from PIL import Image,ImageDraw
d=None
for l in open('/home/user/maps-scratch/rivertowns/r84dbg.err',errors='replace'):
    if l.startswith('DBGW '): d=json.loads(l[5:])
pts=[p for p in d['edge']]; x0=min(p[0] for p in pts)-20000; x1=max(p[0] for p in pts)+20000; y0=min(p[1] for p in pts)-20000; y1=max(p[1] for p in pts)+20000
S=1500/max(x1-x0,y1-y0); f=lambda p:((p[0]-x0)*S,(y1-p[1])*S)
im=Image.new('RGB',(int((x1-x0)*S),int((y1-y0)*S)),'white'); g=ImageDraw.Draw(im)
for w in d['waters']: g.polygon([f(p) for p in w],fill=(190,215,240),outline=(90,130,190))
for w in d['ways']:
    for r in w['runs']: g.line([f(p) for p in r],fill=(150,110,60),width=3)
g.line([f(p) for p in d['prev']+d['prev'][:1]],fill=(90,90,90),width=4)
g.line([f(p) for p in d['edge']+d['edge'][:1]],fill=(200,30,30),width=3)
for p in d['edge']: q=f(p); g.ellipse([q[0]-3,q[1]-3,q[0]+3,q[1]+3],fill=(200,30,30))
for i,x in enumerate(d['xs']): q=f(x['at']); g.ellipse([q[0]-9,q[1]-9,q[0]+9,q[1]+9],outline=(0,120,0),width=3); g.text((q[0]+10,q[1]-6),str(i),fill=(0,90,0))
im.save('/home/user/maps-scratch/rivertowns/r84.png'); print(im.size,(x0/100,y0/100,x1/100,y1/100),1/S/100,'m a pixel',d['xs'])
