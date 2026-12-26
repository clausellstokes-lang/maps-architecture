"""partdraw.py <out.png> <x m> <y m> <half m> "<file.jsonl>=<title>" … : a place of whole towns: outline of the last stage, water, blocks, every way, walls with gates"""
import json,sys
from PIL import Image,ImageDraw,ImageFont
out,x,y,h=sys.argv[1],*map(float,sys.argv[2:5]); P=[a.split('=') for a in sys.argv[5:]]; S=1000
im=Image.new('RGB',(S*len(P)+20*(len(P)+1),S+60),'white'); d=ImageDraw.Draw(im); F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',20)
for i,(p,t) in enumerate(P):
    q=json.loads(open(p).read().strip().split('\n')[-1]); c=Image.new('RGB',(S,S),(214,224,196)); e=ImageDraw.Draw(c); U=lambda a:((a[0]/100-x+h)/(2*h)*S,S-(a[1]/100-y+h)/(2*h)*S)
    e.polygon([U(a) for a in q['stages'][-1]['outline']],fill=(250,247,240),outline=(150,110,60))
    for w in q['water']: e.polygon([U(a) for a in w],fill=(158,196,224))
    for b in q['s8']['blocks']:
        r=b['kerb']; r=r[0] if r and isinstance(r[0][0],list) else r
        if len(r)>2: e.polygon([U(a) for a in r],fill=(222,200,160),outline=(150,126,92))
    for w in q['full']['allways']:
        if len(w['pts'])>1: e.line([U(a) for a in w['pts']],fill=(70,66,62) if w['c'] in('primary','through') else (120,140,200),width=7 if w['c'] in('primary','through') else 2)
    for k,w in enumerate(q['walls']):
        e.line([U(a) for a in w['ring']+w['ring'][:1]],fill=(178,44,44),width=7)
        for m in w['main']:
            for a in (m if isinstance(m[0],list) else [m])[:1]: X,Y=U(a); e.ellipse((X-9,Y-9,X+9,Y+9),fill=(178,44,44),outline='white')
    e.line((S-20-200/(2*h)*S,S-20,S-20,S-20),fill='black',width=4); e.text((S-120,S-48),'200 m',fill='black',font=F)
    im.paste(c,(20+i*(S+20),50)); d.text((20+i*(S+20),14),t,fill='black',font=F)
im.save(out); print(im.size)
