"""python3 draw.py <out.png> <half width m, 0: the wall> <s21 file>[@x,y] … : one stage: water, decks, outline, S3 courses (orange), S4 streets (dark), the square, gates, picks (blue)"""
import json,sys
from PIL import Image,ImageDraw
out=sys.argv[1]; hw=float(sys.argv[2]); F=sys.argv[3:]; S=760; c=min(3,len(F)); im=Image.new('RGB',(S*c,S*((len(F)+c-1)//c)),'white')
for i,p in enumerate(F):
    p,_,at=p.partition('@'); q=json.loads(open(p).readline()); xs=[a[0] for a in q['outline']]; ys=[a[1] for a in q['outline']]; cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2; M=max(max(xs)-min(xs),max(ys)-min(ys))/2+15000
    if hw: M=hw*100; cx,cy=[float(v)*100 for v in at.split(',')] if at else q['centre']
    U=lambda a:(S/2+(a[0]-cx)/M*S/2,S/2-(a[1]-cy)/M*S/2)
    m=Image.new('RGB',(S,S),(240,238,226)); e=ImageDraw.Draw(m); e.polygon([U(a) for a in q['outline']],fill=(250,240,205))
    for w in q['water']: e.polygon([U(a) for a in w],fill=(150,190,224))
    e.polygon([U(a) for a in q['plaza']],fill=(214,120,60))
    for r in q['routes']: e.line([U(a) for a in r['pts']],fill=(235,150,40),width=5)
    for w in q.get('net',[]):
        if len(w['pts'])>1: e.line([U(a) for a in w['pts']],fill=(50,50,50),width=2)
    for d in q['decks']: e.line([U(d[1]),U(d[2])],fill=(120,20,120),width=5)
    for w in q.get('walls',[]):
        g=[U(a) for a in w['ring']]; e.line(g+[g[0]],fill=(190,30,30),width=3)
    for g in q['gates']: x,y=U(g['at']); e.ellipse((x-6,y-6,x+6,y+6),fill=(190,30,30)); e.text((x+8,y-6),str(g['o']),fill='black')
    for g in q['picks']: x,y=U(g['at']); e.rectangle((x-3,y-3,x+3,y+3),fill=(30,60,200))
    e.text((8,8),'/'.join(p.split('/')[-2:])+f"  n {q['n']} gates {len(q['gates'])}",fill='black'); e.rectangle((0,0,S-1,S-1),outline=(170,170,170)); im.paste(m,((i%c)*S,(i//c)*S))
im.save(out)
