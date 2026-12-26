import json,sys
from PIL import Image,ImageDraw
f,cx,cy,r,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]),sys.argv[5]
d=json.load(open(f)); S=1100; k=S/(2*r); P=lambda p:((p['x']/100-cx+r)*k,(cy+r-p['y']/100)*k)
im=Image.new('RGB',(S,S),'#f4efe2'); g=ImageDraw.Draw(im)
for w in d['waters']: g.polygon([P(p) for p in w['ring']],fill='#a9c9e6',outline='#4a7aa8')
for c in d['core']: g.polygon([P(p) for p in c],fill='#d9b48a')
for s in d['streets']: g.line([P(p) for p in s['line']],fill='#8a6d3b',width=3)
E=d['edge']; g.line([P(p) for p in E]+[P(E[0])],fill='#c0392b',width=2)
for i,p in enumerate(E):
    x,y=P(p); g.ellipse([x-2,y-2,x+2,y+2],fill='#c0392b')
for s in d['streets']:
    x,y=P(s['at']); g.rectangle([x-5,y-5,x+5,y+5],fill='#111')
for key,col in (('trial','#1b7a3a'),('built','#6b2fa0')):
    l=d[key].get('line')
    if l: g.line([P(p) for p in l]+[P(l[0])],fill=col,width=2)
im.save(out); print(out)
