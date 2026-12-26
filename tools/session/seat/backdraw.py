"""python3 backdraw.py <out.png> <file.jsonl>:<way,way> … : the whole frame with its main roads, the named ways in colour, two or three a row"""
import json,sys
from PIL import Image,ImageDraw,ImageFont
out=sys.argv[1]; A=[a.rsplit(':',1) for a in sys.argv[2:]]; S=900; c=3 if len(A)>4 else 2; r=(len(A)+c-1)//c
im=Image.new('RGB',(S*c,S*r),'white'); F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
for i,(p,ws) in enumerate(A):
    ws=[int(x) for x in ws.split(',') if x]; d=json.loads(open(p).readline()); cell=Image.new('RGB',(S-8,S-8),(250,248,242)); e=ImageDraw.Draw(cell); f=d['frame'][2][0]
    U=lambda a:((a[0]/f+1)*S/2,(1-a[1]/f)*S/2)
    for w in d['water']: e.polygon([U(a) for a in w],fill=(158,196,224))
    for s in d['stages'][-1:]: e.polygon([U(a) for a in s['outline']],fill=(238,228,206))
    for w in d['walls']: g=[U(a) for a in w['ring']]; e.line(g+[g[0]],fill=(178,44,44),width=4)
    for j,w in enumerate(d['net']):
        if w['c'] in('primary','through') and len(w['pts'])>1: e.line([U(a) for a in w['pts']],fill=(70,66,62),width=2)
    for j,q in zip(ws,((0,90,200),(0,140,60),(200,90,0),(140,0,160))): e.line([U(a) for a in d['net'][j]['pts']],fill=q,width=5)
    for w in d['walls']:
        for m in w['main']:
            for a in (m if isinstance(m[0],list) else [m])[:1]: x,y=U(a); e.ellipse((x-5,y-5,x+5,y+5),fill=(178,44,44),outline='white')
    e.text((10,8),p.split('/')[-1][:-6],fill='black',font=F); im.paste(cell,((i%c)*S,(i//c)*S))
im.save(out); print(out,im.size)
