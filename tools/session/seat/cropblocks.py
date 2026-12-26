"""cropblocks.py <out.png> <x m> <y m> <half m> <file.jsonl>=<title> … : crops of whole towns side by side, blocks over 7000 m2 darker, blocks longer than 160 m with a thick edge"""
import json,sys
from PIL import Image,ImageDraw,ImageFont
from shapely.geometry import Polygon,Point
out,x,y,h=sys.argv[1],*map(float,sys.argv[2:5]); P=[a.split('=') for a in sys.argv[5:]]; S=900; im=Image.new('RGB',(S*len(P)+20*(len(P)+1),S+60),'white'); d=ImageDraw.Draw(im); F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',22)
for i,(p,t) in enumerate(P):
    q=json.loads(open(p).readline()); c=Image.new('RGB',(S,S),(236,238,222)); e=ImageDraw.Draw(c); U=lambda a:((a[0]/100-x+h)/(2*h)*S,S-(a[1]/100-y+h)/(2*h)*S)
    for w in q['water']: e.polygon([U(a) for a in w],fill=(158,196,224))
    for b in q['s8']['blocks']:
        r=b['kerb']; r=r[0] if r and isinstance(r[0][0],list) else r
        if len(r)<3: continue
        g=Polygon(r).buffer(0)
        if g.is_empty or not (abs(g.centroid.x/100-x)<h*1.5 and abs(g.centroid.y/100-y)<h*1.5): continue
        m=g.minimum_rotated_rectangle; xs=list(m.exterior.coords) if m.geom_type=='Polygon' else [(0,0)]*3; L=max(Point(xs[0]).distance(Point(xs[1])),Point(xs[1]).distance(Point(xs[2])))/100
        e.polygon([U(a) for a in r],fill=(196,150,100) if g.area/1e4>7000 else (222,200,160),outline=(120,95,70)); 
        if L>160: e.line([U(a) for a in r]+[U(r[0])],fill=(30,60,160),width=4)
    for w in q['full']['allways']:
        if len(w['pts'])>1 and w['c'] in('primary','through'): e.line([U(a) for a in w['pts']],fill=(70,66,62),width=6)
    for w in q['walls']: e.line([U(a) for a in w['ring']+w['ring'][:1]],fill=(178,44,44),width=7)
    im.paste(c,(20+i*(S+20),50)); d.text((20+i*(S+20),14),t,fill='black',font=F)
im.save(out); print(im.size)
