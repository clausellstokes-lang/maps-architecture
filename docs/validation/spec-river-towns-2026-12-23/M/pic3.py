import json,sys
from PIL import Image,ImageDraw
d=json.load(open(sys.argv[1])); cx,cy,r=map(float,sys.argv[2:5]); out=sys.argv[5]; s=d['slice']; S=1200; k=S/(2*r)
xy=lambda p:(p['x'],p['y']) if isinstance(p,dict) else (p[0],p[1]); P=lambda p:((xy(p)[0]/100-cx+r)*k,(cy+r-xy(p)[1]/100)*k)
im=Image.new('RGB',(S,S),'#f4efe2'); g=ImageDraw.Draw(im); L=s['lattice']; pts=L['points']; V=lambda a:list(a.values()) if isinstance(a,dict) else a
sel=V(s['levelSet']['selected']); share=V(s['levelSet']['rounded']['share']); wat=V(L['water']); T=V(s['field']['T'])
for R in s['site']['water']['faces']: g.polygon([P(p) for p in R],fill='#cfe2f1',outline='#4a7aa8')
for dk in s['site']['water']['decks']: g.line([P(dk['a']),P(dk['b'])],fill='#777',width=4)
for i,p in enumerate(pts):
    x,y=P(p)
    if 0<=x<S and 0<=y<S:
        g.ellipse([x-6,y-6,x+6,y+6],fill='#1b7a3a' if sel[i] else '#ffffff',outline='#2255cc' if wat[i] else '#666')
        g.text((x+7,y-6),f"{share[i]:.2f}",fill='#333')
for rt in s['routes']:
    g.line([P(pts[n]) for n in rt['nodes']],fill='#8a6d3b',width=3)
c=s['levelSet']['contour']; g.line([P(p) for p in c]+[P(c[0])],fill='#e39b2d',width=2)
c=s['levelSet']['outline']; g.line([P(p) for p in c]+[P(c[0])],fill='#c0392b',width=3)
im.save(out); print('level',s['levelSet']['rounded']['level'])
