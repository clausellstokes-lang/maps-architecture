"""python3 netwide.py <out.png> <half width m | 0> <file.jsonl> …: netdraw.py's drawing with S4's roads as wide as the others, main roads coloured by stage (black 1, blue 2, green 3), and a fixed half width in m (0: the town as netdraw.py frames it)"""
import json,sys
from PIL import Image,ImageDraw
out=sys.argv[1]; H=float(sys.argv[2])*100; F=sys.argv[3:]; S=850; n=len(F); c=min(2,n) if n in(2,4) else min(3,n); r=(n+c-1)//c; im=Image.new('RGB',(S*c,S*r),'white')
for i,p in enumerate(F):
    q=json.loads(open(p).readline()); last=[s for s in q['stages'] if s.get('outline')][-1]['outline']; W=[a for w in q['walls'] for a in w['ring']]
    pts=W if H else W+list(last); xs=[a[0] for a in pts]; ys=[a[1] for a in pts]; cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2; M=H or max(max(xs)-min(xs),max(ys)-min(ys))/2+12000
    U=lambda a:(S/2+(a[0]-cx)/M*S/2,S/2-(a[1]-cy)/M*S/2)
    cell=Image.new('RGB',(S,S),(250,248,242)); e=ImageDraw.Draw(cell); e.polygon([U(a) for a in last],fill=(238,220,170))
    for w in q['water']: e.polygon([U(a) for a in w],fill=(158,196,224))
    for w in sorted(q['net'],key=lambda w:w['c'] in('primary','through')):
        if len(w['pts'])>1:
            m=w['c'] in('primary','through'); e.line([U(a) for a in w['pts']],fill={2:(20,70,200),3:(0,140,60)}.get(w['s'],(30,30,30)) if m else (150,135,115),width=3 if m else 1)
    for w in q['walls']:
        g=[U(a) for a in w['ring']]; e.line(g+[g[0]],fill=(190,30,30),width=2)
        for m in w['main']:
            for a in (m if isinstance(m[0],list) else [m])[:1]: x,y=U(a); e.ellipse((x-4,y-4,x+4,y+4),fill=(190,30,30))
    e.text((10,10),'/'.join(p.split('/')[-2:]),fill='black'); e.rectangle((0,0,S-1,S-1),outline=(180,180,180)); im.paste(cell,((i%c)*S,(i//c)*S))
im=im.quantize(48) if out.endswith('q.png') else im; im.save(out,optimize=True)
