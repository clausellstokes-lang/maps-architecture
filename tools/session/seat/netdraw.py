"""python3 netdraw.py <out.png> <file.jsonl> … : towns S1 to S5 (j2towns.sh's lines): water, the last edge's rings, streets, main roads, walls, gates; for my own eyes"""
import json,sys
from PIL import Image,ImageDraw
out=sys.argv[1]; F=sys.argv[2:]; S=900; n=len(F); c=min(3,n); r=(n+c-1)//c; im=Image.new('RGB',(S*c,S*r),'white')
for i,p in enumerate(F):
    q=json.loads(open(p).readline()); last=[s for s in q['stages'] if s.get('outline')][-1]['outline']; pts=[a for w in q['walls'] for a in w['ring']]+list(last)+[a for w in q['net'] if w['s']==len(q['stages']) and w['c']!='primary' for a in w['pts']]
    xs=[a[0] for a in pts]; ys=[a[1] for a in pts]; cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2; M=max(max(xs)-min(xs),max(ys)-min(ys))/2+12000
    U=lambda a:(S/2+(a[0]-cx)/M*S/2,S/2-(a[1]-cy)/M*S/2)
    cell=Image.new('RGB',(S,S),(250,248,242)); e=ImageDraw.Draw(cell); e.polygon([U(a) for a in last],fill=(238,220,170))
    for w in q['water']: e.polygon([U(a) for a in w],fill=(158,196,224))
    for w in q['net']:
        if len(w['pts'])>1: e.line([U(a) for a in w['pts']],fill=(60,60,60) if w['c']=='primary' else (120,105,85),width=3 if w['c']=='primary' else 1)
    for w in q['walls']:
        g=[U(a) for a in w['ring']]; e.line(g+[g[0]],fill=(190,30,30),width=3)
        for m in w['main']:
            for a in (m if isinstance(m[0],list) else [m])[:1]: x,y=U(a); e.ellipse((x-5,y-5,x+5,y+5),fill=(190,30,30))
    e.text((10,10),p.split('/')[-1],fill='black'); e.rectangle((0,0,S-1,S-1),outline=(180,180,180)); im.paste(cell,((i%c)*S,(i//c)*S))
im.save(out)
