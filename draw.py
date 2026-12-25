import json,sys
from PIL import Image,ImageDraw
d=json.load(open(sys.argv[1])); out=sys.argv[2]; cx,cy,r=map(float,sys.argv[3:6])
W=1100; k=W/(2*r); f=lambda p:((p[0]-cx+r)*k,(cy+r-p[1])*k); q=lambda p:f((p['x'],p['y']))
im=Image.new('RGB',(W,W),'white'); g=ImageDraw.Draw(im)
for w in d['water']: g.polygon([q(p) for p in w],fill=(190,215,245),outline=(60,100,200))
for x,y,s,w,i,sh in d['nodes']:
    a,b=f((x,y))
    if 0<=a<=W and 0<=b<=W:
        g.ellipse([a-4,b-4,a+4,b+4],fill=(200,60,60) if s else (170,170,170))
        if r<9000: g.text((a+5,b-5),'%.2f'%sh,fill='black')
cl=lambda L:[q(p) for p in L]+[q(L[0])]
g.line(cl(d['plain']),fill=(180,180,0),width=2); g.line(cl(d['outline']),fill=(0,130,0),width=3)
g.line(cl(d['plaza']),fill='purple',width=2)
for R in d['routes']: g.line([q(p) for p in R],fill=(120,80,30),width=2)
for p in d['gates']: a,b=q(p); g.rectangle([a-6,b-6,a+6,b+6],fill='black')
for a in range(6,len(sys.argv)-3,4):
    x1,y1,x2,y2=map(float,sys.argv[a:a+4]); g.line([f((x1,y1)),f((x2,y2))],fill='red',width=3)
im.save(out)
