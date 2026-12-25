"""look.py <out.png> <raw.json> ...: the raw lines of towns side by side, for looking at only."""
import json,sys
from PIL import Image,ImageDraw
S=900
ims=[]
for f in sys.argv[2:]:
    d=json.load(open(f)); pts=[p for w in d['walls'] for p in w['ring']] or [d['centre']]
    x0,x1=min(p[0] for p in pts),max(p[0] for p in pts); y0,y1=min(p[1] for p in pts),max(p[1] for p in pts)
    m=max(x1-x0,y1-y0)*.5+25000; cx,cy=(x0+x1)/2,(y0+y1)/2
    P=lambda p:((p[0]-cx+m)/(2*m)*S,(cy+m-p[1])/(2*m)*S)
    im=Image.new('RGB',(S,S),'white'); g=ImageDraw.Draw(im)
    for n in d['lastStageLand']['nodes']: q=P(n); g.ellipse([q[0]-3,q[1]-3,q[0]+3,q[1]+3],fill=(205,225,180))
    for w in d['water']: g.polygon([P(p) for p in w],fill=(150,190,230))
    for b in d['blocks']: g.polygon([P(p) for p in b],outline=(170,160,150),fill=(235,228,215))
    for w in d['streets']: g.line([P(p) for p in w['pts']],fill=(170,170,170),width=1)
    for w in d['roads']: g.line([P(p) for p in w['pts']],fill=(190,120,40),width=2)
    for w in d['walls']:
        g.line([P(p) for p in w['ring']+w['ring'][:1]],fill=(0,0,0),width=3)
        for q in w['gates']: q=P(q); g.rectangle([q[0]-4,q[1]-4,q[0]+4,q[1]+4],fill=(220,30,30))
        for v in w['waterGates']:
            for q in v: q=P(q); g.rectangle([q[0]-3,q[1]-3,q[0]+3,q[1]+3],fill=(30,60,220))
    q=P(d['centre']); g.ellipse([q[0]-5,q[1]-5,q[0]+5,q[1]+5],outline=(200,0,0))
    g.line([(20,S-15),(20+20000/(2*m)*S,S-15)],fill=(0,0,0),width=3); g.text((20,S-35),'200 m',fill=0)
    g.text((10,10),f"{d['kind']} {d['seed']} {d['form']} limit {d['limitM']:.0f} m",fill=0); ims.append(im)
W=Image.new('RGB',(S*min(len(ims),3),S*((len(ims)+2)//3)),'white')
for i,im in enumerate(ims): W.paste(im,(S*(i%3),S*(i//3)))
W.save(sys.argv[1])
